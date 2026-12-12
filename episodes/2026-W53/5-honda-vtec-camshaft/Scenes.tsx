import {Readout, Engine, HudLine, Stage, cycleState, ringPath, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Honda VTEC: valve lift is low until the pin locks the rockers, then the intake and exhaust open wider.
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
	const high = k >= 4 && k !== 6 ? 1 : k === 3 ? Math.min(1, p * 1.4) : 0;
	const lift = 0.5 + 0.5 * high;
	const s = cycleState(q * 2160 + 300, sec);
	const s2 = {...s, intake: (s.intake ?? 0) * lift, exhaust: (s.exhaust ?? 0) * lift};
	return (
		<>
			<Engine s={s2} focus={focus} />
			{k >= 2 && k <= 5 && <HudLine path={ringPath([0, 5.9, 0.6], 0.9, true)} closed grow={Math.min(1, p * 2)} r={0.06} />}
		</>
	);
};

const CFG: Cfg[] = [{"a": [[3, 7, 26], [0, 3.6, 0]], "b": [[2.4, 7, 8], [0, 5.2, 0.3]], "at": [0, 5.9, 0], "en": "Honda VTEC", "id": "Honda VTEC"}, {"a": [[3, 7, 15], [0, 3.8, 0]], "b": [[2.4, 7, 8], [0, 5.2, 0.3]], "at": [0, 6.1, 0.6], "en": "Three cam lobes", "id": "Tiga lobe cam"}, {"a": [[2.4, 7, 8], [0, 5.2, 0.3]], "b": [[-4, 7.5, 9.5], [-0.3, 5, 0]], "at": [-0.45, 5.75, 0], "en": "Outer lobes only", "id": "Hanya lobe luar", "focus": ["intake"]}, {"a": [[-4, 7.5, 9.5], [-0.3, 5, 0]], "b": [[2.4, 7, 8], [0, 5.2, 0.3]], "at": [0, 6.4, 0.6], "en": "Oil pushes the pin", "id": "Oli dorong pin", "slow": [0.3, 0.8]}, {"a": [[2.4, 7, 8], [0, 5.2, 0.3]], "b": [[3, 7, 15], [0, 3.8, 0]], "at": [0, 6.1, 0.6], "en": "Rockers locked", "id": "Rocker terkunci", "focus": ["intake", "exhaust"]}, {"a": [[3, 7, 15], [0, 3.8, 0]], "b": [[3.5, 4.5, 10], [0, 2.5, 0]], "at": [0, 3.2, 0.3], "en": "Valves open wider", "id": "Katup lebih lebar", "focus": ["intake", "exhaust"]}, {"a": [[3, 7, 26], [0, 3.6, 0]], "b": [[3, 7, 15], [0, 3.8, 0]], "at": [0, 3.6, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 055'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 055']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
