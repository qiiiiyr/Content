import {EngineBank, Gear, Readout, Rod, Stage, mat, useFocus, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Ford 1.0 EcoBoost: a three-cylinder with no balance shaft; an offset weight on the flywheel and front pulley fights the rocking instead.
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

const Mech = ({q, sec, focus}: M) => {
	const ref = useFocus(focus);
	const a = -((q * 2160 + 40) * Math.PI) / 180;
	const weight = (z: number, r: number) => (
		<group position={[0, 0, z]} rotation={[0, 0, a]}>
			<Gear r={r} teeth={r > 1 ? 36 : 0} width={0.35} />
			<mesh position={[0, -r * 0.62, 0.22]} castShadow>
				<boxGeometry args={[r * 0.7, r * 0.45, 0.2]} />
				<meshStandardMaterial {...mat.red} />
			</mesh>
		</group>
	);
	return (
		<group ref={ref}>
			<EngineBank n={3} crank={q * 2160 + 40} sec={sec} scale={0.8} focus={focus} position={[0, 0, 0]} />
			<group userData={{part: 'flywheel'}}>
				{weight(3.7, 1.25)}
				{weight(-3.4, 0.8)}
			</group>
		</group>
	);
};

const CFG: Cfg[] = [{"a": [[6, 3, 12], [0, 0.6, 3.7]], "b": [[8, 6, 10], [0, 2.2, 0]], "at": [0, 2.2, 3.7], "en": "Ford 1.0 EcoBoost", "id": "Ford 1.0 EcoBoost", "focus": ["flywheel"]}, {"a": [[8, 6, 10], [0, 2.2, 0]], "b": [[9, 4, 1], [0, 2.4, 0]], "at": [0, 4.4, 0], "en": "Three cylinders", "id": "Tiga silinder", "focus": ["piston"]}, {"a": [[7, 7, 9], [0, 2.2, 0]], "b": [[-6, 5, 8], [0, 2, 0]], "at": [0, 4.4, 0], "en": "No balance shaft", "id": "Tanpa balance shaft"}, {"a": [[-6, 5, 8], [0, 2, 0]], "b": [[6, 6, 10], [0, 2.4, 0]], "at": [0, 4.4, 0], "en": "Saves fuel", "id": "Hemat bensin"}, {"a": [[6, 3, 12], [0, 0.4, 3.7]], "b": [[-6, 3, -11], [0, 0.4, -3.4]], "at": [0, 2, 3.7], "en": "Offset weights", "id": "Beban miring", "focus": ["flywheel"], "slow": [0.2, 0.75], "ro": ["TURN", 0, 360, "degrees"]}, {"a": [[8, 6, 10], [0, 2.2, 0]], "b": [[0, 6, 11], [0, 2.4, 0]], "at": [0, 4.6, 0], "en": "Engine of the Year", "id": "Engine of the Year"}, {"a": [[8, 6, 10], [0, 2.2, 0]], "b": [[8, 6, 10], [0, 2.2, 0]], "at": [0, 4, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 075'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 075']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
