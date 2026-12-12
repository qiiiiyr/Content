import {Readout, Engine, HudLine, Stage, cycleState, ringPath, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Honda CVCC: a small pre-chamber glows beside the main chamber, then the flame spreads into the main mixture.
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

const PRE: V3 = [0.7, 5.55, 0.35];
const Mech = ({k, q, p, sec, focus}: M) => {
	const s = cycleState(q * 2160 + 200, sec);
	const glow = k === 3 ? Math.min(1, p * 2) : k >= 1 ? 0.35 : 0;
	return (
		<>
			<Engine s={s} focus={focus} />
			<mesh position={PRE}>
				<sphereGeometry args={[0.32, 24, 24]} />
				<meshStandardMaterial color="#ffb347" emissive="#ff7a18" emissiveIntensity={0.3 + glow * 2.2} transparent opacity={0.85} />
			</mesh>
			{k === 3 && <HudLine path={[PRE, [0.4, 5.3, 0.35], [0, 5.0, 0.3]]} grow={Math.min(1, p * 2)} r={0.06} arrow />}
		</>
	);
};

const CFG: Cfg[] = [{"a": [[3, 7, 26], [0, 3.6, 0]], "b": [[3, 7, 9], [0.3, 5.2, 0.3]], "at": [0.7, 5.9, 0.35], "en": "Honda CVCC", "id": "Honda CVCC"}, {"a": [[3, 7, 15], [0, 3.8, 0]], "b": [[3.6, 7, 8], [0.5, 5.3, 0.3]], "at": [0.7, 5.55, 0.35], "en": "Pre-chamber", "id": "Pra-ruang bakar"}, {"a": [[3.6, 7, 8], [0.5, 5.3, 0.3]], "b": [[2.4, 7, 8], [0, 5.2, 0.3]], "at": [0.7, 5.95, 0.35], "en": "Rich mixture in", "id": "Campuran kaya masuk"}, {"a": [[3.6, 6.4, 7], [0.4, 5.3, 0.3]], "b": [[2.4, 7, 8], [0, 5.2, 0.3]], "at": [0.2, 5.6, 0.3], "en": "Flame spreads", "id": "Api menyebar", "slow": [0.25, 0.8]}, {"a": [[3, 7, 15], [0, 3.8, 0]], "b": [[3.5, 4.5, 10], [0, 2.5, 0]], "at": [0, 3.2, 0.3], "en": "CO \u00b7 HC \u00b7 NOx down", "id": "CO \u00b7 HC \u00b7 NOx turun"}, {"a": [[3, 7, 26], [0, 3.6, 0]], "b": [[3, 7, 15], [0, 3.8, 0]], "at": [0, 3.6, 0], "en": "US 1975 limits met", "id": "Batas AS 1975 terpenuhi"}, {"a": [[3, 7, 26], [0, 3.6, 0]], "b": [[3, 7, 15], [0, 3.8, 0]], "at": [0, 3.6, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'HISTORY LAB', 'No. 063'], id: ['BONGKAR PASANG', 'LAB SEJARAH', 'No. 063']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
