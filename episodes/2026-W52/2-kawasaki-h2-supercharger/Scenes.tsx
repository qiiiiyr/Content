import {interpolate} from 'remotion';
import {type CamKey, Engine, Gear, HudLine, Motorcycle, Readout, Stage, Stream, cycleState, mat, pullBack, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Kawasaki Ninja H2: a centrifugal supercharger driven from the crank through a planetary gear set (9.2 x crank speed),
// so its 69 mm impeller nears 130,000 rpm at the 14,000 rpm limit and packs air in at up to about 1.4 bar of boost.
// The impeller's axle runs along x; air comes in at its nose (+x) and is flung outward into the scroll.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);
const Y = 3.2;
const IMP: V3 = [1.4, Y, 0];
const WHOLE: V3 = [10.1, 4.9, 15.6];
const ENGINE_AT: V3 = [1.4, 4.6, 0];

/** The supercharger: an aluminium impeller (12 curved blades on a cone) in a glass scroll. Parts: impeller, scroll. */
const Impeller = ({spin, focus, glow = 0}: {spin: number; focus?: string[]; glow?: number}) => {
	const root = useFocus(focus);
	return (
		<group ref={root} position={IMP}>
			<group userData={{part: 'impeller'}} rotation={[spin, 0, 0]}>
				<mesh rotation={[0, 0, -Math.PI / 2]} castShadow>
					<cylinderGeometry args={[0.25, 1.1, 1.2, 32]} />
					<meshStandardMaterial {...mat.steel} emissive="#5ee1ff" emissiveIntensity={glow} />
				</mesh>
				{Array.from({length: 12}, (_, i) => (
					<group key={i} rotation={[(i / 12) * Math.PI * 2, 0, 0]}>
						<mesh position={[0, 0.75, 0]} rotation={[0, 0.5, 0.35]} castShadow>
							<boxGeometry args={[1.1, 0.75, 0.05]} />
							<meshStandardMaterial {...mat.steel} />
						</mesh>
					</group>
				))}
			</group>
			<group userData={{part: 'scroll'}}>
				<mesh rotation={[0, 0, Math.PI / 2]} renderOrder={2}>
					<torusGeometry args={[1.7, 0.45, 16, 48]} />
					<meshPhysicalMaterial color="#d6ecf0" transparent opacity={0.2} roughness={0.05} clearcoat={1} depthWrite={false} />
				</mesh>
			</group>
		</group>
	);
};

/** Crank gear driving the planetary set that drives the impeller: crank angle a. Parts: crank, planets. */
const Drive = ({a, focus}: {a: number; focus?: string[]}) => {
	const root = useFocus(focus);
	return (
		<group ref={root}>
			<group userData={{part: 'crank'}}>
				<Gear r={1.4} teeth={28} angle={a} position={[-3.2, Y - 0.6, 0]} rotation={[0, Math.PI / 2, 0]} material={mat.steel} />
			</group>
			<group userData={{part: 'planets'}}>
				<Gear r={0.9} teeth={18} angle={-a * 1.6} position={[-1.2, Y, 0]} rotation={[0, Math.PI / 2, 0]} />
				{[0, 1, 2].map((i) => {
					const b = (i / 3) * Math.PI * 2 + a * 0.4;
					return <Gear key={i} r={0.3} teeth={8} angle={a * 4} position={[-0.6, Y + Math.cos(b) * 0.55, Math.sin(b) * 0.55]} rotation={[0, Math.PI / 2, 0]} material={mat.steel} />;
				})}
			</group>
			<mesh position={[0, Y, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
				<cylinderGeometry args={[0.1, 0.1, 2.6, 16]} />
				<meshStandardMaterial {...mat.steel} />
			</mesh>
		</group>
	);
};

/** No model of the Ninja H2 yet (CLAUDE.md: never put its name on a generic vehicle), so the wide shots show the engine with its supercharger. */
const Bike = ({sec, rpm = 900}: {sec: number; rpm?: number}) => (
	<>
		<group position={[-3.4, 0, 0]} scale={0.6}>
			<Engine s={cycleState(sec * rpm, sec)} valves={false} />
		</group>
		<Impeller spin={(sec * rpm) / 40} />
	</>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3.2, 0]},
		{t: 0.45, pos: [9.1, 4.6, 14.3], look: [0, 3.2, 0]},
		{t: 0.48, pos: [5.4, Y + 1.6, 5], look: IMP, cut: true},
		{t: 1, pos: [4.8, Y + 1.4, 4.4], look: IMP},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.48 ? <Bike sec={sec} /> : <Impeller spin={sec * 30} focus={['impeller']} />}</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Kawasaki Ninja H2" from={0.04} to={0.45} side="left" />
			<Callout cam={cam} at={[1.4, Y + 1.1, 0]} label={lang === 'id' ? 'Udara dipaksa masuk' : 'Air, force-fed'} from={0.55} to={0.98} />
		</>
	);
};

const Supercharger = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-3, 6.5, 7], look: [0.5, 3.4, 0]},
		{t: 0.5, pos: [-2.4, 6, 6.2], look: [0.5, 3.4, 0]},
		{t: 0.53, pos: [4.6, Y + 0.6, 2.8], look: IMP, cut: true},
		{t: 1, pos: [4.2, Y + 0.5, 2.5], look: IMP},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Impeller spin={sec * 4} focus={p < 0.5 ? ['scroll'] : ['impeller']} />
			</Stage>
			<Callout cam={cam} at={[1.4, Y + 1.7, 0]} label="Supercharger" from={0.08} to={0.48} />
			<Callout cam={cam} at={[1.4, Y + 0.6, 0.5]} label={lang === 'id' ? 'Impeller 69 mm' : 'Impeller, 69 mm'} from={0.56} to={0.98} />
		</>
	);
};

const Crank = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-1, 6.5, 9], look: [-1, Y, 0]},
		{t: 0.5, pos: [-0.6, 6, 8.2], look: [-1, Y, 0]},
		{t: 0.53, pos: [-6, Y + 1, 4], look: [-3.2, Y - 0.6, 0], cut: true},
		{t: 1, pos: [-5.6, Y + 0.9, 3.6], look: [-3.2, Y - 0.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Drive a={sec * 2} focus={['crank']} />
				<Impeller spin={sec * 9} />
				<HudLine path={[[-3.2, Y + 1.2, 0.4], [-1.2, Y + 1.3, 0.4], [1.4, Y + 1.3, 0.4]]} grow={interpolate(p, [0.1, 0.45], [0, 1], clamp)} arrow />
			</Stage>
			<Callout cam={cam} at={[0.6, Y + 1.3, 0.4]} label={lang === 'id' ? 'Bukan dari knalpot' : 'Not exhaust-driven'} from={0.1} to={0.5} />
			<Callout cam={cam} at={[-3.2, Y + 0.8, 0]} label={lang === 'id' ? 'Kruk as' : 'Crankshaft'} from={0.56} to={0.98} />
		</>
	);
};

const Planets = ({lang}: SceneProps) => {
	const {sec} = useScene();
	const cam = pb([
		{t: 0, pos: [1.5, Y + 1.5, 4.5], look: [-0.9, Y, 0]},
		{t: 0.5, pos: [1.2, Y + 1.3, 4], look: [-0.9, Y, 0]},
		{t: 0.53, pos: [-2.8, Y + 2.2, 4], look: [-0.9, Y, 0], cut: true},
		{t: 1, pos: [-2.5, Y + 2, 3.6], look: [-0.9, Y, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Drive a={sec * 1.5} focus={['planets']} />
				<Impeller spin={sec * 14} />
			</Stage>
			<Callout cam={cam} at={[-0.6, Y + 0.6, 0]} label={lang === 'id' ? 'Gigi planet' : 'Planetary gears'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[-0.6, Y + 0.6, 0]} label={lang === 'id' ? '9,2 x putaran mesin' : '9.2 x engine speed'} from={0.56} to={0.98} />
		</>
	);
};

const Spin = ({lang}: SceneProps) => {
	const {p} = useScene();
	const r = ramp(p, 0.3, 0.75, 0.25);
	const cam = pb([
		{t: 0, pos: [4.6, Y + 2.2, 4], look: IMP},
		{t: 0.5, pos: [4.2, Y + 2, 3.6], look: IMP},
		{t: 0.53, pos: [3.4, Y - 0.4, -3.6], look: IMP, cut: true},
		{t: 1, pos: [3.1, Y - 0.3, -3.3], look: IMP},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Impeller spin={r.q * 90} focus={['impeller']} glow={r.q * 0.8} />
			</Stage>
			<Readout label={lang === 'id' ? 'IMPELLER' : 'IMPELLER'} from={0} to={130000} unit="rpm" at={[0.05, 0.9]} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Boost = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const path: V3[] = [[4.2, Y, 0], [2.2, Y, 0], [1.4, Y + 1.7, 0], [-0.4, Y + 2.4, 0], [-3, Y + 2.6, 0], [-4.5, Y + 1.2, 0]];
	const cam = pb([
		{t: 0, pos: [0, Y + 3, 9], look: [0, Y + 1, 0]},
		{t: 0.5, pos: [0.4, Y + 2.8, 8.2], look: [0, Y + 1, 0]},
		{t: 0.53, pos: WHOLE, look: [0, 3.2, 0], cut: true},
		{t: 1, pos: [11.2, 5, 16.9], look: [0, 3.2, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? (
					<>
						<Impeller spin={sec * 30} />
						<Stream path={path} t={sec} n={22} speed={1.2} />
						<HudLine path={path} grow={interpolate(p, [0.05, 0.4], [0, 1], clamp)} arrow r={0.03} />
					</>
				) : (
					<Bike sec={sec} rpm={2400} />
				)}
			</Stage>
			<Callout cam={cam} at={[-3, Y + 2.6, 0]} label={lang === 'id' ? '+1,4 bar' : '+1.4 bar boost'} from={0.1} to={0.5} />
			<Callout cam={cam} at={ENGINE_AT} label={lang === 'id' ? 'Lebih banyak tenaga' : 'More power'} from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-10.1, 4.9, 15.6], look: [0, 3.2, 0]}, {t: 1, pos: [-11.7, 5.3, 17.5], look: [0, 3.2, 0]}])}>
				<Bike sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 038'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 038']}} />
		</>
	);
};

export default [Hook, Supercharger, Crank, Planets, Spin, Boost, Finale];
