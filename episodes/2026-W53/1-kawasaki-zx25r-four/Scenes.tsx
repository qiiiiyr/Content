import {EngineBank, GlbModel, Readout, Stage, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Kawasaki ZX-25R: the generated bike (public/models/kawasaki-zx25r.glb) as glass, then a four-cylinder bank that spins up.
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

const Mech = ({k, q, p, sec, focus}: M) => {
	if (k === 6 || (k === 0 && p < 0.5)) return <GlbModel url="models/kawasaki-zx25r.glb" height={5} opacity={0.4} />;
	return <EngineBank n={4} crank={q * (k === 3 ? 3600 : 1800) + 100} sec={sec} scale={0.55} focus={focus} />;
};

const CFG: Cfg[] = [{"a": [[13, 6, 20], [0.5, 2.6, -0.3]], "b": [[12, 4.5, 6], [0, 2.4, 0.3]], "at": [0, 2.4, 0], "en": "Kawasaki ZX-25R", "id": "Kawasaki ZX-25R"}, {"a": [[16, 5.5, 10], [0, 2.2, 0]], "b": [[12, 4.5, 6], [0, 2.4, 0.3]], "at": [0, 3.6, 0], "en": "Four cylinders", "id": "Empat silinder"}, {"a": [[12, 4.5, 6], [0, 2.4, 0.3]], "b": [[7, 7, 12], [0, 2.2, 0]], "at": [0, 3.2, 0.5], "en": "Light pistons", "id": "Piston ringan", "focus": ["piston"]}, {"a": [[16, 5.5, 10], [0, 2.2, 0]], "b": [[12, 4.5, 6], [0, 2.4, 0.3]], "at": [0, 3.6, 0], "en": "About 17,000 rpm", "id": "Sekitar 17.000 rpm", "slow": [0.3, 0.7], "ro": ["REV LIMIT", 3000, 17000, "rpm"]}, {"a": [[12, 4.5, 6], [0, 2.4, 0.3]], "b": [[16, 5.5, 10], [0, 2.2, 0]], "at": [0, 3.7, 0.5], "en": "16 valves", "id": "16 katup", "focus": ["intake", "exhaust"]}, {"a": [[7, 7, 12], [0, 2.2, 0]], "b": [[16, 5.5, 10], [0, 2.2, 0]], "at": [0, 3.2, 0], "en": "Power near 15,500 rpm", "id": "Tenaga di 15.500 rpm"}, {"a": [[13, 6, 20], [0.5, 2.6, -0.3]], "b": [[16, 5.5, 10], [0, 2.2, 0]], "at": [0, 2.4, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 051'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 051']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
