import {Readout, HudLine, Scooter, Stage, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Vespa history: a generic retro scooter shown as glass (not labelled as a Vespa), with the stiff body-and-frame shell lit up.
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

const SHELL: V3[] = [[-2.4, 1.6, 0.9], [-1, 3.3, 1.1], [1, 3.2, 1.1], [2.4, 4.6, 0.9]];
const Mech = ({k, p}: M) => (
	<>
		<Scooter xray={k !== 6} wheel={-p * 6} />
		{k >= 3 && k <= 5 && <HudLine path={SHELL} grow={Math.min(1, p * 2)} r={0.08} arrow />}
	</>
);

const CFG: Cfg[] = [{"a": [[8, 4.5, 12], [0, 2.8, 0]], "b": [[-3, 3, 7], [0, 2.6, 0]], "at": [0, 3.2, 0], "en": "Piaggio, 1946", "id": "Piaggio, 1946"}, {"a": [[8, 4.5, 12], [0, 2.8, 0]], "b": [[5, 4, 8], [1, 3, 0]], "at": [0.5, 3.4, 0], "en": "D'Ascanio", "id": "D'Ascanio"}, {"a": [[-7, 4, 11], [0, 2.8, 0]], "b": [[-4, 3.5, 8], [-1, 2.6, 0]], "at": [-1, 3.2, 0], "en": "Prototype rejected", "id": "Prototipe ditolak"}, {"a": [[6, 5, 10], [0, 2.8, 0]], "b": [[2, 6, 7], [0, 3.4, 0.5]], "at": [0, 3.3, 1.1], "en": "Body = frame", "id": "Bodi = rangka", "slow": [0.3, 0.8]}, {"a": [[5, 3.5, 9], [0, 2.4, 0]], "b": [[-2, 3.2, 7], [0, 2.6, 0]], "at": [0, 3.3, 0], "en": "Step-through", "id": "Tanpa mengangkang"}, {"a": [[-8, 4, 11], [0, 2.8, 0]], "b": [[8, 4.5, 12], [0, 2.8, 0]], "at": [0, 3.2, 0], "en": "80 years later", "id": "80 tahun kemudian"}, {"a": [[8, 4.5, 12], [0, 2.8, 0]], "b": [[7, 4.5, 11], [0, 2.8, 0]], "at": [0, 3.2, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'HISTORY LAB', 'No. 056'], id: ['BONGKAR PASANG', 'LAB SEJARAH', 'No. 056']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
