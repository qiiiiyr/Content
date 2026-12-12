import {Readout, EngineBank, HudLine, Stage, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Bugatti W16: two narrow eight-cylinder banks tilted to 90 degrees; four air paths for the turbos.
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
	const split = k === 1 ? 0.5 : 0;
	return (
		<>
			<group rotation={[0, 0, Math.PI / 4]} position={[-split, 0, 0]}>
				<EngineBank n={8} vee={15} crank={q * 1800} sec={sec} scale={0.3} valves={false} focus={focus} />
			</group>
			<group rotation={[0, 0, -Math.PI / 4]} position={[split, 0, 0]}>
				<EngineBank n={8} vee={15} crank={q * 1800 + 45} sec={sec} scale={0.3} valves={false} focus={focus} />
			</group>
			{(k === 3 || k === 4) && <HudLine path={[[-3, 3.4, 1.6], [0, 1.6, 1.6], [3, 3.4, 1.6]]} grow={Math.min(1, p * 2)} r={0.07} arrow />}
		</>
	);
};

const CFG: Cfg[] = [{"a": [[9, 7, 18], [0, 1.8, 0]], "b": [[8, 5, 8], [0, 1.6, 0]], "at": [0, 3.2, 0], "en": "Bugatti Veyron", "id": "Bugatti Veyron"}, {"a": [[9, 6, 14], [0, 1.8, 0]], "b": [[-3, 6, 9], [0, 1.8, 0]], "at": [0, 3.4, 0], "en": "Two VR8 blocks", "id": "Dua blok VR8"}, {"a": [[0, 9, 11], [0, 1.4, 0]], "b": [[7, 5, 7], [0, 1.6, 0]], "at": [0, 2.6, 0], "en": "90\u00b0 = W16", "id": "90\u00b0 = W16", "slow": [0.3, 0.8]}, {"a": [[9, 6, 14], [0, 1.8, 0]], "b": [[4, 4, 8], [1, 2.4, 1]], "at": [2, 3.6, 1.6], "en": "4 turbochargers", "id": "4 turbo"}, {"a": [[9, 7, 18], [0, 1.8, 0]], "b": [[8, 6, 12], [0, 1.8, 0]], "at": [0, 3.4, 0], "en": "1,001 hp", "id": "1.001 hp"}, {"a": [[9, 7, 18], [0, 1.8, 0]], "b": [[-6, 5, 12], [0, 1.8, 0]], "at": [0, 3.4, 0], "en": "W16 ended in 2024", "id": "W16 berakhir 2024"}, {"a": [[9, 7, 18], [0, 1.8, 0]], "b": [[8, 7, 17], [0, 1.8, 0]], "at": [0, 3.4, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 064'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 064']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
