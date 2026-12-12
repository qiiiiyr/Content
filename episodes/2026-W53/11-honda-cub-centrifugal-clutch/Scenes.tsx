import {Readout, Clutch, HudLine, Stage, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Honda Super Cub centrifugal clutch: shown with the stock Clutch part; release = disconnected at idle, engaged when revved.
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

const Mech = ({k, q, p, sec}: M) => {
	const release = k === 2 ? 1 : k === 3 ? 1 - Math.min(1, q * 1.6) : k === 4 ? Math.abs(Math.sin(p * Math.PI)) : k === 1 ? 0.5 : 0;
	const engine = sec * 8;
	return (
		<>
			<Clutch release={release} engine={engine} disc={release > 0.5 ? engine * 0.05 : engine} heat={k === 3 ? 0.4 : 0} position={[0, 3, 0]} />
			{k === 4 && <HudLine path={[[3, 5.4, 1], [1.5, 4.4, 1], [0.4, 3.5, 1]]} grow={Math.min(1, p * 2)} r={0.06} arrow />}
		</>
	);
};

const CFG: Cfg[] = [{"a": [[10, 5, 14], [0, 3, 0]], "b": [[6, 4, 8], [0, 3, 0]], "at": [0, 4.6, 0], "en": "Honda Super Cub", "id": "Honda Super Cub"}, {"a": [[8, 5, 12], [0, 3, 0]], "b": [[-6, 4, 9], [0, 3, 0]], "at": [0, 4.4, 0], "en": "Centrifugal clutch", "id": "Kopling sentrifugal"}, {"a": [[-6, 4, 9], [0, 3, 0]], "b": [[6, 3, 8], [0, 3, 0]], "at": [0, 4.4, 0], "en": "Disconnected at idle", "id": "Terputus saat langsam"}, {"a": [[6, 4, 9], [0, 3, 0]], "b": [[-5, 3.5, 7], [0, 3, 0]], "at": [0, 4.4, 0], "en": "Weights grip the drum", "id": "Bobot mencengkeram drum", "slow": [0.25, 0.8]}, {"a": [[8, 5, 10], [1, 3, 0]], "b": [[5, 4, 7], [0.8, 3.4, 0.6]], "at": [2, 5.2, 1], "en": "Pedal frees the clutch", "id": "Pedal lepas kopling"}, {"a": [[10, 5, 14], [0, 3, 0]], "b": [[-8, 4, 11], [0, 3, 0]], "at": [0, 4.4, 0], "en": "No stall at red light", "id": "Nggak mati di lampu merah"}, {"a": [[10, 5, 14], [0, 3, 0]], "b": [[9, 5, 13], [0, 3, 0]], "at": [0, 4.6, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 061'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 061']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
