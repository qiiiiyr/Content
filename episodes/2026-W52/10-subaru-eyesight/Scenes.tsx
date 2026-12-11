import {interpolate} from 'remotion';
import {Car, type CamKey, GlbModel, HudLine, Stage, mat, pullBack, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Subaru EyeSight: two cameras behind the windscreen, about 30 cm apart, see the road like two eyes. The nearer an
// object, the more it shifts between the two pictures; from that shift EyeSight works out the distance, warns the
// driver and can brake by itself. Our car faces +x; the car ahead sits at x = gap.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);
const EYES: V3[] = [[1.7, 3.9, 0.45], [1.7, 3.9, -0.45]];
const WHOLE: V3 = [-2, 8, 31];
const CAR_H = 4.6; // height of our car, the generated Subaru Outback model
const CAR_TURN = Math.PI / 2; // the model is generated lengthways along z: turn it so its front points to +x

/** The two cameras on the windscreen. Part: cameras. */
const Eyes = ({focus}: {focus?: string[]}) => {
	const root = useFocus(focus);
	return (
		<group ref={root} userData={{part: 'cameras'}}>
			<mesh position={[1.7, 3.9, 0]} castShadow>
				<boxGeometry args={[0.3, 0.25, 1.3]} />
				<meshStandardMaterial {...mat.dark} />
			</mesh>
			{EYES.map((e, i) => (
				<mesh key={i} position={[e[0] + 0.16, e[1], e[2]]} rotation={[0, 0, Math.PI / 2]}>
					<cylinderGeometry args={[0.1, 0.1, 0.06, 20]} />
					<meshStandardMaterial color="#5ee1ff" emissive="#5ee1ff" emissiveIntensity={1.5} />
				</mesh>
			))}
		</group>
	);
};

/** Our car and the car ahead `gap` units in front, with sight lines from both cameras when `rays` > 0. */
/** `model` swaps our car for the generated Subaru Outback: only in wide shots, where the whole car shows; the close
 * shots at the windscreen keep the plain car so the two cameras sit exactly where they are drawn. */
const Road = ({gap, rays = 0, focus, sec, model = false}: {gap: number; rays?: number; focus?: string[]; sec: number; model?: boolean}) => {
	const target: V3 = [gap - 4.6, 2.4, 0];
	return (
		<>
			{model ? (
				<GlbModel url="models/subaru-outback.glb" height={CAR_H} opacity={0.55} rotation={[0, CAR_TURN, 0]} />
			) : (
				<Car wheel={sec * 3} color="#2c4a7a">
					<></>
				</Car>
			)}
			<Eyes focus={focus} />
			<Car position={[gap, 0, 0]} wheel={sec * 3} color="#8a2d24">
				<></>
			</Car>
			{rays > 0 && EYES.map((e, i) => <HudLine key={i} path={[e, target]} grow={rays} r={0.035} />)}
		</>
	);
};

/** Two little camera pictures, left and right eye, with the car ahead drawn as a box shifted by `shift` (0..1). */
const Pictures = ({shift, lang}: {shift: number; lang: 'en' | 'id'}) => {
	const d = 18 + shift * 70;
	const frame = (x: number, label: string) => (
		<div style={{position: 'absolute', left: x, top: 340, width: 300, height: 210, border: '3px solid #5ee1ff', background: 'rgba(5,20,30,.55)'}}>
			<div style={{position: 'absolute', left: 8, top: 4, color: '#5ee1ff', fontFamily: 'monospace', fontSize: 28, letterSpacing: 2}}>{label}</div>
			<div style={{position: 'absolute', left: 150 - 35 + (label.startsWith('L') ? d : -d) / 2, top: 80, width: 70, height: 60, background: '#c0392b', borderRadius: 6}} />
			<div style={{position: 'absolute', left: 149, top: 30, width: 2, height: 170, background: 'rgba(94,225,255,.5)'}} />
		</div>
	);
	return (
		<>
			{frame(200, lang === 'id' ? 'L · KIRI' : 'L · LEFT')}
			{frame(580, lang === 'id' ? 'R · KANAN' : 'R · RIGHT')}
		</>
	);
};

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-2, 7.4, 31], look: [0.2, 2, 0]},
		{t: 0.45, pos: [-1, 7.2, 29.5], look: [0.2, 2, 0]},
		{t: 0.48, pos: [0.2, 4.6, 2.4], look: [1.7, 3.9, 0], cut: true},
		{t: 1, pos: [0.4, 4.5, 2.1], look: [1.7, 3.9, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Road gap={14} sec={sec} rays={p > 0.48 ? 1 : 0} focus={p > 0.48 ? ['cameras'] : undefined} model={p < 0.48} />
			</Stage>
			<Callout cam={cam} at={[1.7, 3.9, 0]} label="Subaru Outback" from={0.04} to={0.45} side="left" />
			<Callout cam={cam} at={[1.85, 3.9, 0.45]} label={lang === 'id' ? 'Dua mata' : 'Two eyes'} from={0.55} to={0.98} />
		</>
	);
};

const Apart = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [4.4, 4.6, 2.6], look: [1.7, 3.9, 0]},
		{t: 0.5, pos: [4, 4.5, 2.3], look: [1.7, 3.9, 0]},
		{t: 0.53, pos: [2, 6.2, 0.01], look: [1.7, 3.9, 0], cut: true},
		{t: 1, pos: [2, 5.9, 0.01], look: [1.7, 3.9, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Road gap={14} sec={sec} focus={['cameras']} />
				<HudLine path={[[1.9, 4.15, 0.45], [1.9, 4.15, -0.45]]} grow={interpolate(p, [0.55, 0.8], [0, 1], clamp)} arrow r={0.025} />
			</Stage>
			<Callout cam={cam} at={[1.85, 3.9, -0.45]} label={lang === 'id' ? 'Di balik kaca depan' : 'Behind the windscreen'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[1.9, 4.15, 0]} label="≈ 30 cm" from={0.6} to={0.98} />
		</>
	);
};

const Wink = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-2, 6, 6], look: [5, 3, 0]},
		{t: 1, pos: [-1.6, 5.8, 5.4], look: [5, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Road gap={p < 0.5 ? 18 : 9} sec={sec} rays={1} />
			</Stage>
			<Pictures shift={p < 0.5 ? 0.15 : 0.75} lang={lang} />
			<Callout cam={cam} at={[p < 0.5 ? 13.4 : 4.4, 3.4, 0]} label={p < 0.5 ? (lang === 'id' ? 'Jauh: geser sedikit' : 'Far: small jump') : lang === 'id' ? 'Dekat: geser jauh' : 'Close: big jump'} from={0.08} to={0.98} />
		</>
	);
};

const Shift = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const gap = interpolate(p, [0.1, 0.9], [20, 10], clamp);
	const cam = pb([
		{t: 0, pos: [6, 14, 0.01], look: [7, 2, 0]},
		{t: 1, pos: [6, 13, 0.01], look: [7, 2, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Road gap={gap} sec={sec} rays={1} />
			</Stage>
			<Pictures shift={interpolate(gap, [10, 20], [0.8, 0.1])} lang={lang} />
			<Callout cam={cam} at={[gap - 4.6, 2.4, 0]} label={lang === 'id' ? 'Ukur pergeseran' : 'Measures the shift'} from={0.3} to={0.98} />
		</>
	);
};

const Distance = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.15, 0.75, 0.3);
	const gap = interpolate(r.q, [0, 1], [18, 9]);
	const cam = pb([
		{t: 0, pos: [0, 7, 9], look: [6, 2.6, 0]},
		{t: 0.5, pos: [0.6, 6.6, 8.4], look: [6, 2.6, 0]},
		{t: 0.53, pos: [gap + 2, 5, 8], look: [gap - 4.6, 2.6, 0], cut: true},
		{t: 1, pos: [gap + 1.8, 4.8, 7.4], look: [gap - 4.6, 2.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Road gap={gap} sec={sec} rays={1} />
				<HudLine path={[[4.9, 0.3, 2.3], [gap - 4.9, 0.3, 2.3]]} r={0.04} />
			</Stage>
			<Pictures shift={interpolate(gap, [9, 18], [0.85, 0.15])} lang={lang} />
			<Callout cam={cam} at={[(gap) / 2, 0.3, 2.3]} label={lang === 'id' ? 'Jarak' : 'Distance'} from={0.1} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Brake = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const gap = interpolate(p, [0, 0.6], [11, 9.6], clamp);
	const cam = pb([
		{t: 0, pos: [-4, 5.4, 9], look: [3, 2.4, 0]},
		{t: 0.5, pos: [-3.6, 5.2, 8.4], look: [3, 2.4, 0]},
		{t: 0.53, pos: WHOLE, look: [0.2, 2, 0], cut: true},
		{t: 1, pos: [0, 8.2, 33], look: [0.2, 2, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Road gap={gap} sec={sec * (1 - p * 0.8)} rays={1} model={p >= 0.53} />
				{[-4.78].map((x) => (
					<pointLight key={x} position={[x - 0.4, 2.3, 0]} color="#ff3b30" intensity={p > 0.4 ? 30 : 0} distance={4} />
				))}
			</Stage>
			<Callout cam={cam} at={[0, 4.4, 0]} label={lang === 'id' ? 'Peringatan!' : 'Warning!'} from={0.08} to={0.4} />
			<Callout cam={cam} at={[-3, 1.4, 1.9]} label={lang === 'id' ? 'Ngerem sendiri' : 'Brakes by itself'} from={0.45} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-2, 8, -31], look: [0.2, 2, 0]}, {t: 1, pos: [0, 8.6, -33], look: [0.2, 2, 0]}])}>
				<Road gap={14} sec={sec} rays={1} model />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'SAFETY LAB', 'No. 046'], id: ['BONGKAR PASANG', 'LAB KESELAMATAN', 'No. 046']}} />
		</>
	);
};

export default [Hook, Apart, Wink, Shift, Distance, Brake, Finale];
