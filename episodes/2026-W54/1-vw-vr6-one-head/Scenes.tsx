import {EngineBank, Gear, Readout, Rod, Stage, mat, useFocus, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// VW VR6: six cylinders in two rows only 15 degrees apart, under one cylinder head, staggered so the engine stays short.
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

const Mech = ({q, sec, focus}: M) => (
	<EngineBank n={6} vee={15} crank={q * 2160 + 40} sec={sec} scale={0.7} spacing={2.4} focus={focus} position={[0, 0, 0]} />
);

const CFG: Cfg[] = [{"a": [[7, 6, 11], [0, 2.4, 0]], "b": [[3, 7, 8], [0, 3.4, 0]], "at": [0, 4.6, 0], "en": "Volkswagen VR6", "id": "Volkswagen VR6"}, {"a": [[7, 6, 11], [0, 2.4, 0]], "b": [[0, 8, 6], [0, 3, 0]], "at": [0, 4.4, 0], "en": "Only 15° apart", "id": "Cuma 15°", "focus": ["piston"]}, {"a": [[6, 8, 9], [0, 3, 0]], "b": [[-4, 7, 8], [0, 3.2, 0]], "at": [0, 3.8, 0], "en": "One cylinder head", "id": "Satu kepala silinder", "focus": ["head"]}, {"a": [[9, 5, 0.5], [0, 2.4, 0]], "b": [[6, 9, 4], [0, 2.6, 0]], "at": [0, 4.2, 0], "en": "Staggered rows", "id": "Barisan zigzag", "focus": ["piston"]}, {"a": [[7, 6, 11], [0, 2.4, 0]], "b": [[-6, 5, 10], [0, 2.4, 0]], "at": [0, 4.2, 0], "en": "Fits sideways", "id": "Muat melintang"}, {"a": [[5, 5, 9], [0, 2, 0]], "b": [[-5, 6, 8], [0, 2.6, 0]], "at": [0, 4.4, 0], "en": "Every 120°", "id": "Tiap 120°", "focus": ["spark"], "slow": [0.25, 0.8], "ro": ["FIRING", 0, 120, "degrees"]}, {"a": [[7, 6, 11], [0, 2.4, 0]], "b": [[7, 6, 11], [0, 2.4, 0]], "at": [0, 4, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 065'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 065']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
