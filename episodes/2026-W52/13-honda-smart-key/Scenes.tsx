import {interpolate} from 'remotion';
import {type CamKey, Engine, HudLine, Stage, cycleState, mat, pullBack, ringPath, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Honda Smart Key (Vario 160, PCX 160): the Smart Control Unit shares an authentication ID with the key and with the
// engine control module, which gives the immobilizer: no matching key nearby, no engine. Answer Back makes the scooter
// beep and flash its indicators so you can find it; it is not GPS.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);
const WHOLE: V3 = [7.8, 4.4, 12];
const KEY: V3 = [4.6, 2.2, 3.4];
const UNIT: V3 = [0.6, 3.4, 0];
const ECU: V3 = [-1.2, 2.4, 0];
const ENGINE_AT: V3 = [-1.2, 2.4, 0]; // the engine computer: the hook names the scooter on its part

/** The key fob, chip glowing with `chip` 0..1, `wrong` paints it red. Part: key. */
const Fob = ({chip = 0, wrong = false, focus}: {chip?: number; wrong?: boolean; focus?: string[]}) => {
	const root = useFocus(focus);
	return (
		<group ref={root} position={KEY} rotation={[0.3, -0.6, 0]}>
			<group userData={{part: 'key'}}>
				<mesh castShadow>
					<capsuleGeometry args={[0.35, 0.7, 8, 16]} />
					<meshStandardMaterial color={wrong ? '#7a1f1f' : '#1f2124'} roughness={0.5} />
				</mesh>
				<mesh position={[0, 0.1, 0.33]}>
					<boxGeometry args={[0.3, 0.3, 0.04]} />
					<meshStandardMaterial color="#d9ad4f" metalness={0.8} roughness={0.3} emissive="#ffcf6a" emissiveIntensity={chip * 2} />
				</mesh>
			</group>
		</group>
	);
};

/** The control unit and the engine computer inside the scooter. Parts: unit, ecu. */
const Boxes = ({unit = 0, ecu = 0, focus}: {unit?: number; ecu?: number; focus?: string[]}) => {
	const root = useFocus(focus);
	return (
		<group ref={root}>
			<mesh userData={{part: 'unit'}} position={UNIT} castShadow>
				<boxGeometry args={[0.8, 0.5, 0.6]} />
				<meshStandardMaterial {...mat.dark} emissive="#5ee1ff" emissiveIntensity={unit} />
			</mesh>
			<mesh userData={{part: 'ecu'}} position={ECU} castShadow>
				<boxGeometry args={[0.9, 0.4, 0.7]} />
				<meshStandardMaterial {...mat.dark} emissive="#34c759" emissiveIntensity={ecu * 1.5} />
			</mesh>
		</group>
	);
};

/** No model of the Vario 160 yet (CLAUDE.md: never put its name on a scooter that doesn't look like it), so the scooter
 * is shown by its parts only: the engine, the two control boxes and the indicator lamps, on the floor. */
const Scooter = ({sec, run, flash = 0}: {sec: number; run: boolean; flash?: number}) => (
	<>
		<group position={[0, 0.4, -1.2]} scale={0.45}>
			<Engine s={run ? cycleState(sec * 600, sec) : {crank: 0, gas: '#3a4150'}} valves={false} />
		</group>
		{[[2.6, 3.4, 0.6], [-2.6, 3, 0.6]].map((at, i) => (
			<group key={i}>
				<mesh position={at as V3}>
					<sphereGeometry args={[0.22, 16, 16]} />
					<meshStandardMaterial color="#ffb020" emissive="#ffb020" emissiveIntensity={0.2 + flash * 3} />
				</mesh>
				{flash > 0 && <pointLight position={at as V3} color="#ffb020" intensity={flash * 40} distance={4} />}
			</group>
		))}
	</>
);

/** Radio rings from a to b: `g` 0..1 how far they have travelled. */
const Radio = ({from, to, g}: {from: V3; to: V3; g: number}) => {
	const at: V3 = [from[0] + (to[0] - from[0]) * g, from[1] + (to[1] - from[1]) * g, from[2] + (to[2] - from[2]) * g];
	return g > 0 && g < 1 ? <HudLine path={ringPath(at, 0.4 + g * 0.3, true)} closed r={0.03} /> : null;
};

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3.4, 0]},
		{t: 0.45, pos: [7, 4.2, 11], look: [0, 3.4, 0]},
		{t: 0.48, pos: [3.2, 5.2, 5], look: [0.4, 3.4, 0], cut: true},
		{t: 1, pos: [2.9, 5, 4.5], look: [0.4, 3.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Scooter sec={sec} run={false} />
				<Boxes focus={p > 0.48 ? ['ecu'] : undefined} />
			</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Honda Vario 160" from={0.04} to={0.45} />
			<Callout cam={cam} at={ECU} label={lang === 'id' ? 'Mesin menolak hidup' : 'Engine refuses'} from={0.55} to={0.98} />
		</>
	);
};

const Code = ({lang}: SceneProps) => {
	const {p} = useScene();
	const cam = pb([
		{t: 0, pos: [KEY[0] + 1.6, KEY[1] + 1, KEY[2] + 1.6], look: KEY},
		{t: 0.5, pos: [KEY[0] + 1.4, KEY[1] + 0.9, KEY[2] + 1.4], look: KEY},
		{t: 0.53, pos: [KEY[0] - 1.6, KEY[1] + 0.8, KEY[2] + 1.6], look: KEY, cut: true},
		{t: 1, pos: [KEY[0] - 1.4, KEY[1] + 0.7, KEY[2] + 1.4], look: KEY},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Fob chip={interpolate(p, [0.4, 0.6], [0, 1], clamp)} focus={['key']} />
			</Stage>
			<Callout cam={cam} at={[KEY[0], KEY[1] + 0.5, KEY[2]]} label="Smart Key" from={0.08} to={0.5} />
			<Callout cam={cam} at={[KEY[0], KEY[1] + 0.1, KEY[2] + 0.3]} label={lang === 'id' ? 'Kode ID rahasia' : 'Secret ID code'} from={0.56} to={0.98} />
		</>
	);
};

const Ask = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [7, 6, 9], look: [2.4, 2.8, 1.5]},
		{t: 1, pos: [6.4, 5.8, 8.2], look: [2.4, 2.8, 1.5]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Scooter sec={sec} run={false} />
				<Boxes unit={1} focus={['unit']} />
				<Fob chip={p > 0.55 ? 1 : 0.2} />
				<Radio from={UNIT} to={KEY} g={interpolate(p, [0.1, 0.45], [0, 1], clamp)} />
				<Radio from={KEY} to={UNIT} g={interpolate(p, [0.55, 0.9], [0, 1], clamp)} />
			</Stage>
			<Callout cam={cam} at={UNIT} label="Smart Control Unit" from={0.08} to={0.5} />
			<Callout cam={cam} at={KEY} label={lang === 'id' ? 'Kunci menjawab' : 'The key answers'} from={0.56} to={0.98} />
		</>
	);
};

const Match = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.15, 0.7, 0.3);
	const ok = interpolate(r.q, [0.3, 0.5], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [2.6, 4.6, 4], look: [-0.3, 2.9, 0]},
		{t: 0.5, pos: [2.3, 4.4, 3.6], look: [-0.3, 2.9, 0]},
		{t: 0.53, pos: [-3.4, 4.4, 4.4], look: [-0.6, 2.6, -0.4], cut: true},
		{t: 1, pos: [-3, 4.2, 4], look: [-0.6, 2.6, -0.4]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Scooter sec={sec} run={ok > 0.9} />
				<Boxes unit={1} ecu={ok} focus={['unit', 'ecu']} />
				<HudLine path={[UNIT, [-0.3, 3.2, 0], ECU]} grow={ok} arrow />
			</Stage>
			<Callout cam={cam} at={UNIT} label={lang === 'id' ? 'Kode cocok' : 'Code matches'} from={0.1} to={0.5} />
			<Callout cam={cam} at={ECU} label="Immobilizer: OK" from={0.56} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Wrong = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [7, 6, 9], look: [2.4, 2.8, 1.5]},
		{t: 0.5, pos: [6.4, 5.8, 8.2], look: [2.4, 2.8, 1.5]},
		{t: 0.53, pos: [2.6, 4.6, 4], look: [-0.3, 2.9, 0], cut: true},
		{t: 1, pos: [2.3, 4.4, 3.6], look: [-0.3, 2.9, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Scooter sec={sec} run={false} />
				<Boxes unit={1} focus={p > 0.53 ? ['ecu'] : undefined} />
				<Fob wrong chip={0.3} />
				<Radio from={UNIT} to={KEY} g={interpolate(p, [0.05, 0.4], [0, 1], clamp)} />
			</Stage>
			<Callout cam={cam} at={KEY} label={lang === 'id' ? 'Kunci salah' : 'Wrong key'} from={0.1} to={0.5} />
			<Callout cam={cam} at={ECU} label={lang === 'id' ? 'Mesin tetap mati' : 'Engine stays dead'} from={0.56} to={0.98} />
		</>
	);
};

const Find = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const flash = Math.sin(sec * 12) > 0 ? 1 : 0;
	const cam = pb([
		{t: 0, pos: [10, 6, 14], look: [0, 3, 0]},
		{t: 1, pos: [9, 5.6, 12.6], look: [0, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Scooter sec={sec} run={false} flash={p > 0.15 ? flash : 0} />
				{p > 0.15 && [0, 1, 2].map((i) => <HudLine key={i} path={ringPath([0, 4.2, 0], 0.6 + ((sec * 0.9 + i / 3) % 1) * 2.4, true)} closed r={0.03} />)}
			</Stage>
			<Callout cam={cam} at={[0, 4.6, 0]} label="Answer Back" from={0.08} to={0.5} />
			<Callout cam={cam} at={[0, 4.6, 0]} label={lang === 'id' ? 'Bukan GPS' : 'Not GPS'} from={0.56} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-7.8, 4.4, 12], look: [0, 3.4, 0]}, {t: 1, pos: [-9, 4.8, 13.5], look: [0, 3.4, 0]}])}>
				<Scooter sec={sec} run />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'SAFETY LAB', 'No. 049'], id: ['BONGKAR PASANG', 'LAB KESELAMATAN', 'No. 049']}} />
		</>
	);
};

export default [Hook, Code, Ask, Match, Wrong, Find, Finale];
