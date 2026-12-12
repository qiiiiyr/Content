import {Readout, Engine, HudLine, Stage, cycleState, mat, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Yamaha Autolube: an oil tank and a small pump feed the engine; the throttle cable meters the pump.
type V3 = [number, number, number];
type M = {k: number; q: number; p: number; sec: number; focus?: string[]};
type Cfg = {a: [V3, V3]; b: [V3, V3]; at: V3; en: string; id: string; focus?: string[]; slow?: [number, number]; ro?: [string, number, number, string]};
const nudge = (v: V3, l: V3): V3 => [v[0] + (l[0] - v[0]) * 0.07, v[1] + (l[1] - v[1]) * 0.07, v[2] + (l[2] - v[2]) * 0.07];
const shots = (c: Cfg): CamKey[] => [
	{t: 0, pos: c.a[0], look: c.a[1]},
	{t: 0.48, pos: nudge(c.a[0], c.a[1]), look: c.a[1]},
	{t: 0.52, pos: c.b[0], look: c.b[1], cut: true},
	{t: 1, pos: nudge(c.b[0], c.b[1]), look: c.b[1]},
];

const TANK: V3 = [-3.2, 4.6, 0];
const PUMP: V3 = [-1.9, 1.5, 0.6];
const oil: V3[] = [[-3.2, 3.7, 0], [-3.2, 2.2, 0.3], PUMP, [-1.0, 2.6, 0.3]];
const cable: V3[] = [[3, 6, 0.6], [3.4, 3.5, 0.6], [0, 1.8, 0.8], PUMP];
const Mech = ({k, q, p, sec, focus}: M) => (
	<>
		<Engine s={cycleState(q * 2160 + 200, sec)} valves={false} focus={focus} />
		<mesh position={TANK} castShadow>
			<cylinderGeometry args={[0.9, 0.9, 1.8, 32]} />
			<meshStandardMaterial color="#d98a1f" roughness={0.3} metalness={0.2} transparent opacity={0.8} emissive="#a35a00" emissiveIntensity={k === 2 ? 0.8 : 0.25} />
		</mesh>
		<mesh position={PUMP} castShadow>
			<boxGeometry args={[0.9, 0.7, 0.7]} />
			<meshStandardMaterial {...mat.brass} emissive="#ff9a2a" emissiveIntensity={k === 3 ? 0.6 : 0} />
		</mesh>
		{k >= 2 && k !== 4 && <HudLine path={oil} grow={k === 2 ? Math.min(1, p * 2) : 1} r={0.07} arrow />}
		{k >= 4 && k !== 5 && <HudLine path={cable} grow={k === 4 ? Math.min(1, p * 2) : 1} r={0.05} arrow />}
	</>
);

const CFG: Cfg[] = [{"a": [[3, 7, 26], [0, 3.6, 0]], "b": [[3, 7, 15], [0, 3.8, 0]], "at": [-3.2, 4.6, 0], "en": "Yamaha Autolube", "id": "Yamaha Autolube"}, {"a": [[3, 7, 15], [0, 3.8, 0]], "b": [[2.4, 7, 8], [0, 5.2, 0.3]], "at": [0, 3.2, 0.3], "en": "Oil mixed by hand", "id": "Dicampur manual"}, {"a": [[-6, 6, 9], [-2.4, 3.6, 0]], "b": [[-4, 3.5, 7], [-2.2, 2, 0.4]], "at": [-3.2, 5.8, 0], "en": "Separate oil tank", "id": "Tangki oli terpisah"}, {"a": [[-4, 3.5, 7], [-2.2, 2, 0.4]], "b": [[-1, 3.5, 7], [-1.2, 2, 0.4]], "at": [-1.9, 1.5, 0.6], "en": "Pump follows engine", "id": "Pompa ikut mesin", "slow": [0.3, 0.8]}, {"a": [[4, 7, 10], [1.5, 3.8, 0.4]], "b": [[1, 3.5, 7], [0, 2, 0.8]], "at": [3, 6, 0.6], "en": "Throttle cable", "id": "Kabel gas"}, {"a": [[3, 7, 15], [0, 3.8, 0]], "b": [[3.5, 4.5, 10], [0, 2.5, 0]], "at": [0, 3.2, 0.3], "en": "Oil burns with fuel", "id": "Oli ikut terbakar", "focus": ["piston"]}, {"a": [[3, 7, 26], [0, 3.6, 0]], "b": [[3, 7, 15], [0, 3.8, 0]], "at": [0, 3.6, 0], "en": "", "id": ""}];

const Scene = ({i, lang}: {i: number; lang: SceneProps['lang']}) => {
	const c = CFG[i];
	const {p, sec} = useScene();
	const r = c.slow ? ramp(p, c.slow[0], c.slow[1], 0.25) : {q: p, slow: false};
	const cam = shots(c);
	return (
		<>
			<Stage cam={cam}>
				<Mech k={i} q={r.q} p={p} sec={sec} focus={c.focus} />
			</Stage>
			<Callout cam={cam} at={c.at} label={lang === 'id' ? c.id : c.en} from={0.1} to={0.95} />
			{c.slow && <TimeTag show={r.slow} lang={lang} />}
			{c.ro && <Readout label={c.ro[0]} from={c.ro[1]} to={c.ro[2]} unit={c.ro[3]} at={[0.05, 0.9]} />}
		</>
	);
};

const Finale = () => {
	const {p, sec} = useScene();
	const c = CFG[6];
	return (
		<>
			<Stage cam={[{t: 0, pos: c.a[0], look: c.a[1]}, {t: 1, pos: nudge(c.a[0], c.a[1]), look: c.a[1]}]}>
				<Mech k={6} q={p} p={p} sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 052'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 052']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
