import {EngineBank, Gear, Readout, Rod, Stage, mat, useFocus, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Moto Guzzi V85 TT: 90-degree V-twin set across the frame, crank along the bike, so revving twists the bike (torque reaction) and a shaft drives the rear wheel.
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
	const ref = useFocus(focus);
	const lean = k === 0 || k === 3 || k === 4 ? -0.12 * Math.sin(Math.PI * Math.min(1, p * 1.4)) : 0;
	return (
		<group ref={ref} rotation={[0, 0, lean]}>
			<EngineBank n={2} vee={90} offsets={[0, 270]} crank={q * (k === 3 ? 1080 : 2160) + 40} sec={sec} scale={1} focus={focus} position={[0, 0, 0]} />
			<group userData={{part: 'shaft'}}>
				<Rod from={[0, 0, -0.6]} to={[0, 0, -6]} r={0.22} material={mat.brass} />
			</group>
		</group>
	);
};

const CFG: Cfg[] = [{"a": [[6, 6, 11], [0, 2.4, 0]], "b": [[0, 4, 12], [0, 2.6, 0]], "at": [0, 5.4, 0], "en": "Moto Guzzi V85 TT", "id": "Moto Guzzi V85 TT"}, {"a": [[0, 5, 12], [0, 2.4, 0]], "b": [[7, 7, 8], [0, 2.6, 0]], "at": [0, 5.6, 0], "en": "90° V-twin, sideways", "id": "V-twin 90°, melintang", "focus": ["piston", "head"]}, {"a": [[8, 5, 16], [0, 1.5, -2]], "b": [[-8, 6, 14], [0, 1.5, -2]], "at": [-1, 1.4, -2], "en": "Lengthwise crank", "id": "Kruk as membujur", "focus": ["crank"]}, {"a": [[0, 4, 12], [0, 2.4, 0]], "b": [[5, 5, 10], [0, 2.4, 0]], "at": [0, 5.4, 0], "en": "Torque reaction", "id": "Reaksi torsi", "focus": ["crank"], "slow": [0.25, 0.8], "ro": ["REV", 1500, 7000, "rpm"]}, {"a": [[0, 3, 12], [0, 2.4, 0]], "b": [[-6, 5, 9], [0, 2.4, 0]], "at": [0, 5.4, 0], "en": "The lean", "id": "Goyangannya"}, {"a": [[8, 5, -9], [0, 0.4, -3]], "b": [[3, 3, -10], [0, 0.4, -4]], "at": [0, 1.2, -4], "en": "Drive shaft", "id": "Kardan", "focus": ["shaft"]}, {"a": [[6, 6, 11], [0, 2.4, 0]], "b": [[6, 6, 11], [0, 2.4, 0]], "at": [0, 4, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 071'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 071']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
