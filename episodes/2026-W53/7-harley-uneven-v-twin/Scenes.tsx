import {EngineBank, Readout, Stage, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Harley V-twin: two cylinders 45 degrees apart on one crank, firing 315 then 405 degrees apart.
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

const Mech = ({k, q, sec, focus}: M) => (
	<EngineBank n={2} vee={45} offsets={[0, 315]} crank={q * (k === 3 ? 900 : 2160) + 40} sec={sec} scale={1} focus={focus} position={[0, 0, 0]} />
);

const CFG: Cfg[] = [{"a": [[6, 6, 12], [0, 3.2, 0]], "b": [[3, 7.5, 8], [0, 4.2, 0]], "at": [0, 5, 0], "en": "Harley-Davidson V-twin", "id": "Harley-Davidson V-twin"}, {"a": [[6, 6, 12], [0, 3.2, 0]], "b": [[0, 3, 8], [0, 1.6, 0.3]], "at": [0, 1.4, 0.4], "en": "One crankpin", "id": "Satu crankpin", "focus": ["crank"]}, {"a": [[5, 6, 11], [0, 3.4, 0]], "b": [[-5, 6, 9], [0, 4.2, 0]], "at": [-0.8, 5.6, 0], "en": "Fires, then 315\u00b0", "id": "Tembak, lalu 315\u00b0"}, {"a": [[-5, 6, 9], [0, 4.2, 0]], "b": [[5, 6, 11], [0, 3.4, 0]], "at": [0.8, 5.6, 0], "en": "Waits 405\u00b0", "id": "Menunggu 405\u00b0", "slow": [0.25, 0.8], "ro": ["GAP", 315, 405, "degrees"]}, {"a": [[6, 6, 12], [0, 3.2, 0]], "b": [[4, 4, 9], [0, 3, 0]], "at": [0, 4.2, 0], "en": "The rumble", "id": "Gemuruh khas"}, {"a": [[6, 6, 12], [0, 3.2, 0]], "b": [[0, 7, 9], [0, 3.8, 0]], "at": [0, 5.4, 0], "en": "Shakes more", "id": "Lebih bergetar"}, {"a": [[6, 6, 12], [0, 3.2, 0]], "b": [[4, 6, 11], [0, 3.2, 0]], "at": [0, 4, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 057'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 057']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
