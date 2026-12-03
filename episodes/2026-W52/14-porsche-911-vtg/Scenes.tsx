import {interpolate} from 'remotion';
import {Car, type CamKey, Engine, Readout, Stage, Stream, Turbo, cycleState, mat, pullBack, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Porsche 911 Turbo (997, 2006): the first petrol production car with variable turbine geometry. A ring of movable
// guide vanes around each turbine: nearly closed at low revs (narrow gaps speed the exhaust onto the turbine, so it
// boosts early), wide open at high revs (lots of flow, no choking). Diesels had it for years; petrol exhaust runs near
// 1,000 °C. The turbo's shaft runs along x, turbine at x = -1.5.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 3.0);
const TY = 3.2;
const TURB: V3 = [-1.5, TY, 0];
const TL: V3 = [-1.5, TY + 1.4, 0]; // aim above the turbo so it sits below the readout
const WHOLE: V3 = [14.4, 6.2, 19.2];
const ENGINE_AT: V3 = [-1.5, 5.4, 0];

/** The guide vane ring around the turbine: `open` 0 = vanes nearly closed (lying around the ring), 1 = open (pointing
 * at the centre). `heat` reddens them. Part: vanes. */
const Vanes = ({open, heat = 0.4, focus}: {open: number; heat?: number; focus?: string[]}) => {
	const root = useFocus(focus);
	return (
		<group ref={root} position={TURB}>
			<group userData={{part: 'vanes'}}>
				{Array.from({length: 11}, (_, i) => {
					const a = (i / 11) * Math.PI * 2;
					return (
						<group key={i} rotation={[a, 0, 0]}>
							<mesh position={[0, 1.7, 0]} rotation={[(1 - open) * 1.25, 0, 0]} castShadow>
								<boxGeometry args={[0.5, 0.7, 0.08]} />
								<meshStandardMaterial {...mat.steel} emissive="#ff6a1a" emissiveIntensity={heat} />
							</mesh>
						</group>
					);
				})}
				<mesh rotation={[0, 0, Math.PI / 2]}>
					<torusGeometry args={[2.15, 0.07, 10, 48]} />
					<meshStandardMaterial {...mat.brass} />
				</mesh>
			</group>
		</group>
	);
};

/** Exhaust jets through the vane gaps: faster and thinner when the vanes are closed. */
const Jets = ({open, t}: {open: number; t: number}) => (
	<>
		{[0, 1, 2, 3].map((i) => {
			const a = (i / 4) * Math.PI * 2 + 0.3;
			const out: V3 = [TURB[0], TY + Math.cos(a) * 2.8, Math.sin(a) * 2.8];
			const tip: V3 = [TURB[0], TY + Math.cos(a + 0.5) * 0.9, Math.sin(a + 0.5) * 0.9];
			return <Stream key={i} path={[out, tip]} t={t} n={8} color="#ff9a3c" size={0.07 + open * 0.06} speed={1.8 - open * 1.1} glow={1.5} />;
		})}
	</>
);

/** No model of the 911 Turbo yet (CLAUDE.md: never put its name on a generic vehicle), so the wide shots show the VTG turbo. */
const P911 = ({sec}: {sec: number}) => (
	<>
		<Turbo spin={sec * 30} heat={0.6} position={[0, TY, 0]} />
		<Vanes open={0.5} />
	</>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const open = interpolate(p, [0.6, 0.95], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3, 0]},
		{t: 0.45, pos: [13.1, 5.6, 17.6], look: [0, 3, 0]},
		{t: 0.48, pos: [-6, TY + 1.4, 4], look: TL, cut: true},
		{t: 1, pos: [-5.4, TY + 1.3, 3.6], look: TL},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.48 ? <P911 sec={sec} /> : (
					<>
						<Turbo spin={sec * 20} heat={0.6} position={[0, TY, 0]} />
						<Vanes open={open} focus={['vanes']} />
					</>
				)}
			</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Porsche 911 Turbo" from={0.04} to={0.45} side="right" />
			<Callout cam={cam} at={[TURB[0], TY + 2.2, 0]} label={lang === 'id' ? 'Turbo berubah bentuk' : 'A shape-shifting turbo'} from={0.55} to={0.98} />
		</>
	);
};

const Ring = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-6.6, TY + 0.6, 0.01], look: TL},
		{t: 0.5, pos: [-6, TY + 0.6, 0.01], look: TL},
		{t: 0.53, pos: [-4, TY + 3, 3.4], look: [-1.5, TY + 1.4, 0], cut: true},
		{t: 1, pos: [-3.6, TY + 2.8, 3], look: [-1.5, TY + 1.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Turbo spin={sec * 6} heat={0.5} position={[0, TY, 0]} />
				<Vanes open={0.5} focus={['vanes']} />
			</Stage>
			<Callout cam={cam} at={[TURB[0], TY + 2.2, 0]} label={lang === 'id' ? 'Cincin sudu pengarah' : 'Ring of guide vanes'} from={0.08} to={0.98} />
		</>
	);
};

const Closed = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const open = interpolate(p, [0.05, 0.4], [0.5, 0], clamp);
	const cam = pb([
		{t: 0, pos: [-6.6, TY + 0.6, 0.01], look: TL},
		{t: 0.5, pos: [-6, TY + 0.6, 0.01], look: TL},
		{t: 0.53, pos: [-4.4, TY + 2.4, -3.4], look: TL, cut: true},
		{t: 1, pos: [-4, TY + 2.2, -3], look: TL},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Turbo spin={sec * 4} heat={0.4} position={[0, TY, 0]} />
				<Vanes open={open} focus={['vanes']} />
				<Jets open={open} t={sec} />
			</Stage>
			<Readout label={lang === 'id' ? 'PUTARAN RENDAH' : 'LOW REVS'} from={1500} to={2000} unit="rpm" at={[0, 0.5]} />
			<Callout cam={cam} at={[TURB[0], TY + 1.7, 0]} label={lang === 'id' ? 'Celah sempit' : 'Narrow gaps'} from={0.56} to={0.98} />
		</>
	);
};

const Early = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.15, 0.75, 0.3);
	const cam = pb([
		{t: 0, pos: [-5.4, TY + 1, 2.4], look: TL},
		{t: 0.5, pos: [-5, TY + 0.9, 2.1], look: TL},
		{t: 0.53, pos: [2, TY + 2.4, 6], look: [0, TY, 0], cut: true},
		{t: 1, pos: [1.8, TY + 2.2, 5.4], look: [0, TY, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Turbo spin={r.q * 70} heat={0.6} position={[0, TY, 0]} />
				<Vanes open={0} />
				<Jets open={0} t={sec} />
			</Stage>
			<Readout label="BOOST" from={0} to={1} decimals={1} unit="bar" at={[0.1, 0.8]} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Open = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const open = interpolate(p, [0.1, 0.45], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [-6.6, TY + 0.6, 0.01], look: TL},
		{t: 0.5, pos: [-6, TY + 0.6, 0.01], look: TL},
		{t: 0.53, pos: [-3.6, TY + 3.2, 3.6], look: TL, cut: true},
		{t: 1, pos: [-3.2, TY + 3, 3.2], look: TL},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Turbo spin={sec * 50} heat={0.8} position={[0, TY, 0]} />
				<Vanes open={open} focus={['vanes']} heat={0.8} />
				<Jets open={open} t={sec} />
			</Stage>
			<Readout label={lang === 'id' ? 'PUTARAN TINGGI' : 'HIGH REVS'} from={5000} to={7000} unit="rpm" at={[0, 0.5]} />
			<Callout cam={cam} at={[TURB[0], TY + 1.7, 0]} label={lang === 'id' ? 'Sudu terbuka lebar' : 'Vanes wide open'} from={0.56} to={0.98} />
		</>
	);
};

const Heat = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-4.6, TY + 1.6, 3.2], look: TL},
		{t: 0.5, pos: [-4.2, TY + 1.5, 2.9], look: TL},
		{t: 0.53, pos: WHOLE, look: [0, 3, 0], cut: true},
		{t: 1, pos: [15.7, 6.8, 20.8], look: [0, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? (
					<>
						<Turbo spin={sec * 30} heat={1} position={[0, TY, 0]} />
						<Vanes open={0.6} heat={1.6} focus={['vanes']} />
					</>
				) : <P911 sec={sec * 1.4} />}
			</Stage>
			{p < 0.53 && <Readout label={lang === 'id' ? 'GAS BUANG BENSIN' : 'PETROL EXHAUST'} from={1000} to={1000} unit="°C" at={[0, 0.5]} />}
			<Callout cam={cam} at={ENGINE_AT} label={lang === 'id' ? 'Bensin pertama' : 'First on petrol'} from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-14.4, 6.2, 19.2], look: [0, 3, 0]}, {t: 1, pos: [-16.8, 7, 22.4], look: [0, 3, 0]}])}>
				<P911 sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 050'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 050']}} />
		</>
	);
};

export default [Hook, Ring, Closed, Early, Open, Heat, Finale];
