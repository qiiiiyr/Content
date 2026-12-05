import {interpolate} from 'remotion';
import {type CamKey, Engine, GlbModel, Readout, Stage, Stream, cycleState, mat, pullBack, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Yamaha NMAX VVA (Variable Valve Actuation): the intake side has two cam lobes, a gentle one and a tall one. Below
// about 6,000 rpm the intake rocker follows the gentle lobe; above it the engine switches to the tall lobe, so the
// intake valves open wider. The exhaust side never changes. A "VVA" light shows when it has switched.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);
const CAM_Y = 7.6;
const CAM_X = -0.45; // above the intake valve of the engine below
const WHOLE: V3 = [7.8, 4.4, 12];
const ENGINE_AT: V3 = [0, 2.2, -1.2];

/** One intake lobe on the camshaft: a round base and a nose `h` tall, turned by `a`. */
const Lobe = ({h, z, a}: {h: number; z: number; a: number}) => (
	<group position={[0, 0, z]} rotation={[0, 0, a]}>
		<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
			<cylinderGeometry args={[0.34, 0.34, 0.3, 32]} />
			<meshStandardMaterial {...mat.steel} />
		</mesh>
		<mesh position={[0, -0.2 - h / 2, 0]} castShadow>
			<boxGeometry args={[0.36, h + 0.2, 0.3]} />
			<meshStandardMaterial {...mat.steel} />
		</mesh>
	</group>
);

/** Camshaft with the gentle (z +) and tall (z -) lobes and the rocker that sits on one of them (`high` 0..1 slides it
 * across). Parts: low, high, rocker. */
const Vva = ({a, high, focus}: {a: number; high: number; focus?: string[]}) => {
	const root = useFocus(focus);
	return (
		<group ref={root} position={[CAM_X, CAM_Y, 0]}>
			<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
				<cylinderGeometry args={[0.12, 0.12, 2.4, 16]} />
				<meshStandardMaterial {...mat.dark} />
			</mesh>
			<group userData={{part: 'low'}}>
				<Lobe h={0.22} z={0.3} a={a} />
			</group>
			<group userData={{part: 'high'}}>
				<Lobe h={0.55} z={-0.3} a={a} />
			</group>
			<group userData={{part: 'rocker'}}>
				<mesh position={[0, -0.75, 0.3 - high * 0.6]} castShadow>
					<boxGeometry args={[0.9, 0.18, 0.34]} />
					<meshStandardMaterial {...mat.brass} />
				</mesh>
			</group>
		</group>
	);
};

/** Engine and cam together at crank angle deg: the intake valve's lift follows the lobe in use. */
const Head = ({deg, sec, high, focus, camFocus}: {deg: number; sec: number; high: number; focus?: string[]; camFocus?: string[]}) => {
	const s = cycleState(deg, sec);
	return (
		<>
			<Engine s={{...s, intake: (s.intake ?? 0) * (0.5 + 0.5 * high)}} focus={focus} />
			<Vva a={(deg * Math.PI) / 360} high={high} focus={camFocus} />
		</>
	);
};

/** The Yamaha NMAX (generated model public/models/yamaha-nmax.glb) as glass, with the running engine inside. */
const Glass = ({sec, rpm = 600}: {sec: number; rpm?: number}) => (
	<GlbModel url="models/yamaha-nmax.glb" height={5.5} opacity={0.38}>
		<group position={[0, 1.5, -1.2]} scale={0.3}>
			<Engine s={cycleState(sec * rpm, sec)} valves={false} />
		</group>
	</GlbModel>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3.4, 0]},
		{t: 0.45, pos: [7, 4.2, 11], look: [0, 3.4, 0]},
		{t: 0.48, pos: [3.4, CAM_Y + 1.2, 4.6], look: [CAM_X, CAM_Y - 0.4, 0], cut: true},
		{t: 1, pos: [3, CAM_Y + 1, 4.1], look: [CAM_X, CAM_Y - 0.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.48 ? <Glass sec={sec} /> : <Head deg={sec * 300} sec={sec} high={interpolate(p, [0.7, 0.8], [0, 1], clamp)} camFocus={['high']} />}</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Yamaha NMAX · VVA" from={0.04} to={0.45} />
			<Readout label="ENGINE" from={4000} to={6000} unit="rpm" at={[0.5, 0.8]} />
		</>
	);
};

const TwoLobes = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [3, CAM_Y + 0.6, 3.2], look: [CAM_X, CAM_Y - 0.3, 0]},
		{t: 0.5, pos: [2.6, CAM_Y + 0.5, 2.8], look: [CAM_X, CAM_Y - 0.3, 0]},
		{t: 0.53, pos: [-3, CAM_Y + 0.6, -2.4], look: [CAM_X, CAM_Y - 0.3, 0], cut: true},
		{t: 1, pos: [-2.6, CAM_Y + 0.5, -2.1], look: [CAM_X, CAM_Y - 0.3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Head deg={sec * 120} sec={sec} high={0} camFocus={p < 0.5 ? ['low'] : ['high']} />
			</Stage>
			<Callout cam={cam} at={[CAM_X, CAM_Y + 0.35, 0.3]} label={lang === 'id' ? 'Bubungan landai' : 'Gentle lobe'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[CAM_X, CAM_Y + 0.35, -0.3]} label={lang === 'id' ? 'Bubungan tinggi' : 'Tall lobe'} from={0.56} to={0.98} />
		</>
	);
};

const Low = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [3.4, 6.4, 6], look: [0, 5, 0]},
		{t: 0.5, pos: [3, 6.2, 5.4], look: [0, 5, 0]},
		{t: 0.53, pos: [-2.6, 5.4, 4.2], look: [-0.45, 4.6, 0], cut: true},
		{t: 1, pos: [-2.3, 5.3, 3.8], look: [-0.45, 4.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Head deg={sec * 240} sec={sec} high={0} focus={['intake']} camFocus={['rocker', 'low']} />
			</Stage>
			<Callout cam={cam} at={[CAM_X, CAM_Y - 0.75, 0.3]} label={lang === 'id' ? 'Ikut bubungan landai' : 'Follows the gentle lobe'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[-0.45, 4.9, 0]} label={lang === 'id' ? 'Klep buka sedikit' : 'Valve opens a little'} from={0.56} to={0.98} />
		</>
	);
};

const Switch = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const high = interpolate(p, [0.25, 0.55], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [2.4, CAM_Y - 0.2, 3], look: [CAM_X, CAM_Y - 0.6, 0]},
		{t: 0.6, pos: [2.1, CAM_Y - 0.2, 2.6], look: [CAM_X, CAM_Y - 0.6, 0]},
		{t: 0.63, pos: [0.6, CAM_Y + 1.4, 3.6], look: [CAM_X, CAM_Y - 0.4, 0], cut: true},
		{t: 1, pos: [0.4, CAM_Y + 1.3, 3.2], look: [CAM_X, CAM_Y - 0.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Head deg={sec * 200} sec={sec} high={high} camFocus={['rocker']} />
			</Stage>
			<Readout label="ENGINE" from={5800} to={6200} unit="rpm" at={[0.1, 0.5]} />
			<Callout cam={cam} at={[CAM_X, CAM_Y - 0.75, 0.3 - high * 0.6]} label={lang === 'id' ? 'Pindah ke bubungan tinggi' : 'Switches to the tall lobe'} from={0.3} to={0.98} />
		</>
	);
};

const Wide = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.2, 0.75, 0.3);
	const cam = pb([
		{t: 0, pos: [-3, 5.2, 4.4], look: [-0.45, 4.6, 0]},
		{t: 0.5, pos: [-2.7, 5.1, 4], look: [-0.45, 4.6, 0]},
		{t: 0.53, pos: [0, 5.4, 7], look: [0, 4.4, 0], cut: true},
		{t: 1, pos: [0.3, 5.3, 6.4], look: [0, 4.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Head deg={r.q * 720} sec={sec} high={1} focus={['intake']} />
				<Stream path={[[-2.4, 6.8, 0.3], [-0.5, 5.2, 0.3], [-0.2, 3.6, 0.3]]} t={sec} n={20} speed={1.3} />
			</Stage>
			<Callout cam={cam} at={[-0.45, 4.8, 0]} label={lang === 'id' ? 'Klep buka lebar' : 'Valve opens wider'} from={0.1} to={0.5} />
			<Callout cam={cam} at={[-1.6, 6.2, 0.3]} label={lang === 'id' ? 'Udara lebih banyak' : 'More air in'} from={0.56} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Light = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-3.4, 6.4, 5.6], look: [0.45, 5.2, 0]},
		{t: 0.5, pos: [-3, 6.2, 5], look: [0.45, 5.2, 0]},
		{t: 0.53, pos: WHOLE, look: [0, 3.4, 0], cut: true},
		{t: 1, pos: [8.6, 4.6, 13], look: [0, 3.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.53 ? <Head deg={sec * 400} sec={sec} high={1} focus={['exhaust']} /> : <Glass sec={sec} rpm={1600} />}</Stage>
			<Callout cam={cam} at={[0.45, 5, 0]} label={lang === 'id' ? 'Klep buang: tetap' : 'Exhaust: unchanged'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[0, 4.4, 0]} label={lang === 'id' ? 'Lampu VVA menyala' : 'VVA light on'} from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-7.8, 4.4, 12], look: [0, 3.4, 0]}, {t: 1, pos: [-9, 4.8, 13.5], look: [0, 3.4, 0]}])}>
				<Glass sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 041'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 041']}} />
		</>
	);
};

export default [Hook, TwoLobes, Low, Switch, Wide, Light, Finale];
