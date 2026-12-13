import {interpolate} from 'remotion';
import {type CamKey, EngineBank, GlbModel, HudLine, Readout, Stage, pullBack, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// GM Dynamic Fuel Management (Chevrolet Silverado V8): any cylinder can be switched off, in 17 patterns, down to a
// single one; patterns can rotate, so which cylinders work changes from one cycle to the next. A switched-off cylinder's
// lifters collapse, its valves stay shut and it gets no fuel. The older system only went 8 <-> 4.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.9);
const WHOLE: V3 = [17.5, 7.2, 23];
const ENGINE_AT: V3 = [0, 2.6, 0]; // a point on the truck for the wide-shot labels
const TRUCK_ENGINE: V3 = [-3.4, 0.6, 0]; // the V8 under the bonnet (tune with a still)
const V8 = {n: 8, vee: 90, scale: 0.55, spacing: 2.8} as const;
const ALL = Array(8).fill(true);
const HALF = [true, false, false, true, true, false, false, true];
const ONE = (i: number) => Array.from({length: 8}, (_, k) => k === i % 8);

/** The Chevrolet Silverado (generated model public/models/chevrolet-silverado.glb) as glass, with its V8 under the
 * bonnet; the engine bank is turned to run front to back. `active` switches cylinders off. */
const Truck = ({sec, active = ALL}: {sec: number; active?: boolean[]}) => (
	<GlbModel url="models/chevrolet-silverado.glb" height={4.4} opacity={0.38}>
		<group position={TRUCK_ENGINE} rotation={[0, Math.PI / 2, 0]} scale={0.6}>
			<EngineBank {...V8} crank={sec * 900} sec={sec} active={active} />
		</group>
	</GlbModel>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3, 0]},
		{t: 0.45, pos: [16, 6.6, 21.4], look: [0, 3, 0]},
		{t: 0.48, pos: [6, 7, 7], look: [0, 2.6, 0], cut: true},
		{t: 1, pos: [5.4, 6.6, 6.4], look: [0, 2.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.48 ? <Truck sec={sec} /> : <EngineBank {...V8} crank={sec * 500} sec={sec} active={ONE(2)} />}</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Chevy Silverado" from={0.04} to={0.45} side="right" />
			<Callout cam={cam} at={[1.2, 4.2, -0.8]} label={lang === 'id' ? 'Cuma 1 silinder' : 'Just 1 cylinder'} from={0.55} to={0.98} />
		</>
	);
};

const Cruise = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [3, 4.6, 13], look: [0, 2.4, 0]},
		{t: 0.5, pos: [2, 4.4, 12], look: [0, 2.4, 0]},
		{t: 0.53, pos: [-6, 6, 6], look: [0, 2.6, 0], cut: true},
		{t: 1, pos: [-5.4, 5.6, 5.4], look: [0, 2.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? (
					<>
						<Truck sec={sec} />
						<HudLine path={[[-6, 0.2, 2.6], [6, 0.2, 2.6]]} grow={interpolate(p, [0.05, 0.4], [0, 1], clamp)} arrow />
					</>
				) : (
					<EngineBank {...V8} crank={sec * 500} sec={sec} />
				)}
			</Stage>
			<Callout cam={cam} at={[0, 0.4, 2.6]} label={lang === 'id' ? 'Jalan datar' : 'Flat road'} from={0.1} to={0.5} />
			<Callout cam={cam} at={[0, 3.6, 0]} label={lang === 'id' ? 'Boros: 8 silinder' : 'Wasteful: all 8'} from={0.58} to={0.98} />
		</>
	);
};

const AnyOne = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [5, 7, 6], look: [0, 2.6, 0]},
		{t: 0.5, pos: [4.5, 6.6, 5.4], look: [0, 2.6, 0]},
		{t: 0.53, pos: [-5, 7, -5], look: [0, 2.6, 0], cut: true},
		{t: 1, pos: [-4.5, 6.6, -4.5], look: [0, 2.6, 0]},
	]);
	const k = Math.floor(sec * 2.5);
	const random = Array.from({length: 8}, (_, i) => ((i * 5 + k * 3) % 8) > 2);
	return (
		<>
			<Stage cam={cam}>
				<EngineBank {...V8} crank={sec * 500} sec={sec} active={p < 0.5 ? HALF : random} />
			</Stage>
			<Callout cam={cam} at={[0, 4.2, 0]} label={lang === 'id' ? 'Dulu: 8 atau 4' : 'Old: 8 or 4'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[0, 4.2, 0]} label={lang === 'id' ? 'Sekarang: silinder mana saja' : 'Now: any cylinder'} from={0.56} to={0.98} />
		</>
	);
};

const Lifters = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [3.4, 5.2, 4.6], look: [0.9, 3.2, -2.3]},
		{t: 0.5, pos: [3, 5, 4], look: [0.9, 3.2, -2.3]},
		{t: 0.53, pos: [-2.6, 4.4, 1.6], look: [0.9, 3.2, -2.3], cut: true},
		{t: 1, pos: [-2.3, 4.3, 1.3], look: [0.9, 3.2, -2.3]},
	]);
	const off = Array.from({length: 8}, (_, i) => i !== 0);
	return (
		<>
			<Stage cam={cam}>
				<EngineBank {...V8} crank={sec * 300} sec={sec} active={off} focus={p < 0.5 ? ['intake', 'exhaust'] : ['piston']} />
			</Stage>
			<Callout cam={cam} at={[1.9, 2.8, -2.3]} label={lang === 'id' ? 'Klep tetap tertutup' : 'Valves stay shut'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[1.2, 2.0, -2.3]} label={lang === 'id' ? 'Tanpa bensin' : 'No fuel'} from={0.56} to={0.98} />
		</>
	);
};

const Patterns = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.2, 0.75, 0.3);
	const cyc = Math.floor(r.q * 10);
	const cam = pb([
		{t: 0, pos: [0, 8.4, 6], look: [0, 2.6, 0]},
		{t: 0.5, pos: [0.4, 8, 5.4], look: [0, 2.6, 0]},
		{t: 0.53, pos: [6.5, 5, -2], look: [0, 2.6, 0], cut: true},
		{t: 1, pos: [6, 4.8, -1.8], look: [0, 2.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<EngineBank {...V8} crank={r.q * 7200} sec={sec} active={ONE(cyc * 3)} />
			</Stage>
			<Readout label={lang === 'id' ? 'POLA' : 'PATTERNS'} from={1} to={17} unit={lang === 'id' ? 'kombinasi' : 'combinations'} at={[0.05, 0.6]} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Load = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const n = Math.round(interpolate(p, [0.05, 0.45], [1, 8], clamp));
	const active = Array.from({length: 8}, (_, i) => i < n);
	const cam = pb([
		{t: 0, pos: [-5.4, 6.6, 6], look: [0, 2.6, 0]},
		{t: 0.5, pos: [-4.8, 6.2, 5.4], look: [0, 2.6, 0]},
		{t: 0.53, pos: WHOLE, look: [0, 3, 0], cut: true},
		{t: 1, pos: [19, 7.8, 25], look: [0, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.53 ? <EngineBank {...V8} crank={sec * 700} sec={sec} active={active} /> : <Truck sec={sec * 1.4} />}</Stage>
			<Callout cam={cam} at={[0, 4.2, 0]} label={lang === 'id' ? 'Gas diinjak: silinder balik' : 'More load: cylinders back'} from={0.1} to={0.5} />
			<Callout cam={cam} at={ENGINE_AT} label="V8" from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [23, 8, 25], look: [-1.5, 3, 0]}, {t: 1, pos: [25, 8.8, 28], look: [-1.5, 3, 0]}])}>
				<Truck sec={sec} active={ONE(5)} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 043'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 043']}} />
		</>
	);
};

export default [Hook, Cruise, AnyOne, Lifters, Patterns, Load, Finale];
