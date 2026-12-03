import {interpolate} from 'remotion';
import {Car, type CamKey, Engine, EngineBank, HudLine, Readout, Stage, Stream, cycleState, pullBack, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Toyota's hydrogen-engine GR Corolla race car: the GR Corolla's 1.6-litre three-cylinder turbo with high-pressure
// hydrogen direct injection; spark-ignited like petrol, but no carbon in the fuel, so the exhaust is mostly water
// vapour. Since 2023 it carries liquid hydrogen (stored at about -253 °C).
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);
const WHOLE: V3 = [14.4, 6.2, 19.2];
const ENGINE_AT: V3 = [1.6, 3.6, 0];
const TANK: V3 = [-2.8, 2.2, 0];
const H2 = '#7fc8ff';

/** The hydrogen tank in the back of the car: an insulated glass vessel with blue liquid. Part: tank. */
const Tank = ({focus, frost = 0}: {focus?: string[]; frost?: number}) => {
	const root = useFocus(focus);
	return (
		<group ref={root} position={TANK}>
			<group userData={{part: 'tank'}}>
				<mesh rotation={[Math.PI / 2, 0, 0]} renderOrder={2}>
					<capsuleGeometry args={[0.8, 1.8, 8, 24]} />
					<meshPhysicalMaterial color="#e6f4ff" transparent opacity={0.3} roughness={0.1} clearcoat={1} depthWrite={false} />
				</mesh>
				<mesh position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
					<capsuleGeometry args={[0.55, 1.6, 8, 24]} />
					<meshStandardMaterial color={H2} emissive={H2} emissiveIntensity={0.4 + frost} transparent opacity={0.8} />
				</mesh>
			</group>
		</group>
	);
};

/** No model of the GR Corolla H2 yet (CLAUDE.md: never put its name on a generic vehicle), so the wide shots show its three-cylinder engine and hydrogen tank. */
const Corolla = ({sec}: {sec: number}) => (
	<>
		<EngineBank n={3} crank={sec * 900} sec={sec} scale={0.6} spacing={2.6} position={[1.6, 0, 0]} />
		<Tank />
	</>
);

/** One cylinder close up with the hydrogen jet from the injector (shown as the plug-side part). */
const Cylinder = ({deg, sec, jet, water = 0, focus}: {deg: number; sec: number; jet: number; water?: number; focus?: string[]}) => {
	const s = cycleState(deg, sec);
	return (
		<>
			<Engine s={{...s, gas: s.gasGlow ? '#9fd8ff' : s.gas}} focus={focus} />
			{jet > 0 && <Stream path={[[0, 5.4, 0.5], [0.1, 4.4, 0.4], [0, 3.6, 0]]} t={sec} n={14} color={H2} speed={1.6} opacity={jet} />}
			{water > 0 && <Stream path={[[0.5, 6, 0], [1.6, 7, 0], [3.4, 7.4, 0]]} t={sec} n={16} color="#e6f4ff" size={0.14} speed={0.7} opacity={water} glow={0.4} />}
		</>
	);
};

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3, 0]},
		{t: 0.45, pos: [13.1, 5.6, 17.6], look: [0, 3, 0]},
		{t: 0.48, pos: [3.6, 6, 7], look: [0, 4.6, 0], cut: true},
		{t: 1, pos: [3.2, 5.8, 6.3], look: [0, 4.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.48 ? <Corolla sec={sec} /> : <Cylinder deg={sec * 300} sec={sec} jet={1} />}</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Toyota GR Corolla H2" from={0.04} to={0.45} />
			<Callout cam={cam} at={[0, 4.6, 0.5]} label={lang === 'id' ? 'Bakar hidrogen' : 'Burns hydrogen'} from={0.55} to={0.98} />
		</>
	);
};

const Three = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [6, 5.6, 7], look: [0, 2.4, 0]},
		{t: 0.5, pos: [5.4, 5.2, 6.3], look: [0, 2.4, 0]},
		{t: 0.53, pos: [-5, 4.4, 5], look: [0, 2.6, 0], cut: true},
		{t: 1, pos: [-4.5, 4.2, 4.5], look: [0, 2.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<EngineBank n={3} crank={sec * 500} sec={sec} scale={0.6} focus={p < 0.5 ? undefined : ['spark']} />
			</Stage>
			<Callout cam={cam} at={[0, 4, 0]} label={lang === 'id' ? '1.6 L, 3 silinder turbo' : '1.6 L 3-cylinder turbo'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[0, 3.4, 1.6]} label={lang === 'id' ? 'Sistem bahan bakar baru' : 'New fuel system'} from={0.56} to={0.98} />
		</>
	);
};

const Inject = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [2.4, 6.2, 4.2], look: [0, 5, 0.4]},
		{t: 0.5, pos: [2.1, 6, 3.8], look: [0, 5, 0.4]},
		{t: 0.53, pos: [-2.6, 5.4, 3.6], look: [0, 4.4, 0.3], cut: true},
		{t: 1, pos: [-2.3, 5.3, 3.2], look: [0, 4.4, 0.3]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Cylinder deg={200 + p * 120} sec={sec} jet={interpolate(p, [0.05, 0.2], [0, 1], clamp)} focus={['spark']} />
			</Stage>
			<Callout cam={cam} at={[0, 5.6, 0.5]} label={lang === 'id' ? 'Injektor hidrogen' : 'Hydrogen injector'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[0, 4.3, 0.4]} label={lang === 'id' ? 'Langsung ke silinder' : 'Straight into the cylinder'} from={0.56} to={0.98} />
		</>
	);
};

const Burn = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.2, 0.7, 0.25);
	const cam = pb([
		{t: 0, pos: [3, 5.4, 5.6], look: [0, 4.2, 0]},
		{t: 0.45, pos: [2.7, 5.2, 5], look: [0, 4.2, 0]},
		{t: 0.48, pos: [-3.4, 3.6, 5], look: [0, 3, 0], cut: true},
		{t: 1, pos: [-3, 3.5, 4.5], look: [0, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Cylinder deg={330 + r.q * 180} sec={sec} jet={0} focus={p < 0.48 ? ['spark'] : ['piston']} />
			</Stage>
			<Callout cam={cam} at={[0, 4.2, 0.5]} label={lang === 'id' ? 'Busi menyala' : 'Spark'} from={0.05} to={0.45} />
			<Callout cam={cam} at={[0, 2.6, 0.9]} label={lang === 'id' ? 'Piston terdorong' : 'Piston pushed'} from={0.52} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Water = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [3.4, 7.4, 6], look: [1.4, 6, 0]},
		{t: 0.5, pos: [3, 7.2, 5.4], look: [1.4, 6, 0]},
		{t: 0.53, pos: [-1, 8, 7], look: [2, 6.6, 0], cut: true},
		{t: 1, pos: [-0.8, 7.8, 6.4], look: [2, 6.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Cylinder deg={560 + p * 140} sec={sec} jet={0} water={1} focus={['exhaust']} />
			</Stage>
			<Callout cam={cam} at={[0.45, 5.6, 0]} label={lang === 'id' ? 'Tanpa karbon' : 'No carbon'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[2.4, 7.2, 0]} label={lang === 'id' ? 'Uap air' : 'Water vapour'} from={0.56} to={0.98} />
		</>
	);
};

const Liquid = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-1, 4.4, 5], look: TANK},
		{t: 0.5, pos: [-1.4, 4.2, 4.5], look: TANK},
		{t: 0.53, pos: WHOLE, look: [0, 3, 0], cut: true},
		{t: 1, pos: [15.7, 6.8, 20.8], look: [0, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? (
					<>
						<Tank focus={['tank']} frost={0.6} />
						<HudLine path={[[TANK[0] + 1.6, TANK[1], 0], [0, 2.2, 0], [2.8, 1.6, 0]]} grow={interpolate(p, [0.1, 0.45], [0, 1], clamp)} arrow />
					</>
				) : (
					<Corolla sec={sec} />
				)}
			</Stage>
			<Readout label={lang === 'id' ? 'HIDROGEN CAIR' : 'LIQUID HYDROGEN'} from={-253} to={-253} unit="°C" at={[0, 0.5]} />
			<Callout cam={cam} at={TANK} label={lang === 'id' ? 'Tangki muat lebih banyak' : 'Holds more'} from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-14.4, 6.2, 19.2], look: [0, 3, 0]}, {t: 1, pos: [-16.8, 7, 22.4], look: [0, 3, 0]}])}>
				<Corolla sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 045'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 045']}} />
		</>
	);
};

export default [Hook, Three, Inject, Burn, Water, Liquid, Finale];
