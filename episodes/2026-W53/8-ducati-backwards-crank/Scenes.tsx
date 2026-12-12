import {Readout, Engine, Gear, HudLine, Stage, Wheel, cycleState, ringPath, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Ducati counter-rotating crank: a wheel turns one way, the crank gear the other, with arrows; the engine sits beside them.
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

const Mech = ({k, q, p, sec, focus}: M) => (
	<>
		<Wheel r={1.8} angle={-q * 14} position={[-4, 1.8, 0]} />
		<Gear r={1.1} teeth={14} width={0.5} angle={q * 14} position={[0, 2.4, 0]} />
		<group position={[3.6, 0, 0]} scale={0.55}>
			<Engine s={cycleState(q * 2160, sec)} focus={focus} />
		</group>
		{k >= 1 && k <= 4 && <HudLine path={ringPath([-4, 1.8, 0.7], 2.3, true)} grow={Math.min(1, p * 2)} r={0.08} arrow />}
		{k >= 1 && k <= 4 && <HudLine path={ringPath([0, 2.4, 0.7], 1.5, true).reverse()} grow={Math.min(1, p * 2)} r={0.08} arrow />}
		{k === 5 && <HudLine path={[[-1.8, 2.4, 0.5], [0.2, 3.9, 0.5], [2.4, 2.4, 0.5]]} grow={Math.min(1, p * 2)} r={0.06} />}
	</>
);

const CFG: Cfg[] = [{"a": [[-1, 5, 20], [-0.5, 2.2, 0]], "b": [[0, 4, 9], [0, 2.4, 0]], "at": [0, 4.2, 0], "en": "Ducati Panigale V4", "id": "Ducati Panigale V4"}, {"a": [[-2, 5, 17], [-1.8, 2.2, 0]], "b": [[-2, 4, 10], [-2, 2.2, 0.5]], "at": [-2, 4.4, 0], "en": "Opposite to wheels", "id": "Berlawanan roda"}, {"a": [[-6, 5, 14], [-4, 1.8, 0]], "b": [[-6, 3, 9], [-4, 1.8, 0]], "at": [-4, 4.2, 0], "en": "Gyroscopic pull", "id": "Tarikan giroskopik"}, {"a": [[-1, 5, 14], [-1, 2.4, 0]], "b": [[0, 4, 9], [0, 2.4, 0]], "at": [0, 4, 0], "en": "Part of it cancelled", "id": "Sebagian ditiadakan", "slow": [0.3, 0.8]}, {"a": [[4, 5, 15], [2, 2.4, 0]], "b": [[5, 4, 9], [3.6, 2.4, 0.4]], "at": [3.6, 4, 0], "en": "Front end held down", "id": "Roda depan tertahan"}, {"a": [[0, 5, 12], [0.2, 3, 0]], "b": [[0, 3.5, 8], [0.2, 2.8, 0.5]], "at": [0.2, 4, 0.5], "en": "Extra gear", "id": "Gir tambahan"}, {"a": [[-1, 5, 20], [-0.5, 2.2, 0]], "b": [[0, 5, 19], [-0.5, 2.2, 0]], "at": [0, 4.2, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 058'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 058']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
