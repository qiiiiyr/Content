import {Readout, EngineBank, HudLine, Stage, Turbo, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Toyota GR Yaris: a three-cylinder bank with a turbo beside it and air/fuel lines.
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

const AIR: V3[] = [[2.2, 2.6, 1.4], [2.2, 2.6, 0], [0.8, 2.8, 0]];
const Mech = ({k, q, p, sec, focus}: M) => (
	<>
		<EngineBank n={3} crank={q * 2160 + 100} sec={sec} scale={0.8} focus={focus} />
		<group position={[3, 2.4, 0.2]} scale={0.45}>
			<Turbo spin={q * 60} heat={k >= 2 ? 0.8 : 0.3} />
		</group>
		{(k === 2 || k === 3) && <HudLine path={AIR} grow={Math.min(1, p * 2)} r={0.07} arrow />}
	</>
);

const CFG: Cfg[] = [{"a": [[14, 5.5, 14], [0.5, 2.4, 0]], "b": [[8, 4.5, 6], [0.5, 2.4, 0]], "at": [1, 4, 0], "en": "Toyota GR Yaris", "id": "Toyota GR Yaris"}, {"a": [[14, 5.5, 14], [0.5, 2.4, 0]], "b": [[10, 6, 7], [0, 2.6, 0]], "at": [0, 4, 0], "en": "1.6 L, 3 cylinders", "id": "1.6 L, 3 silinder"}, {"a": [[6, 4, 9], [3, 2.4, 0.2]], "b": [[6, 3.5, 5], [3, 2.4, 0.2]], "at": [3, 3.6, 0.2], "en": "Turbo packs air in", "id": "Turbo menjejal udara", "slow": [0.3, 0.8]}, {"a": [[9, 5, 8], [1.5, 2.6, 0]], "b": [[5, 8, 6], [0, 3.6, 0]], "at": [0, 3.6, 0], "en": "Direct + port injection", "id": "Injeksi langsung + port"}, {"a": [[14, 5.5, 14], [0.5, 2.4, 0]], "b": [[8, 4.5, 5], [0, 2.4, 0.5]], "at": [0, 3.6, 0.5], "en": "Three big pistons", "id": "Tiga piston besar", "focus": ["piston"]}, {"a": [[14, 5.5, 14], [0.5, 2.4, 0]], "b": [[10, 5, 9], [0.5, 2.4, 0]], "at": [0.5, 3.8, 0], "en": "257 hp \u00b7 268 hp", "id": "257 hp \u00b7 268 hp"}, {"a": [[14, 5.5, 14], [0.5, 2.4, 0]], "b": [[13, 5.5, 13], [0.5, 2.4, 0]], "at": [0.5, 3.8, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 059'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 059']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
