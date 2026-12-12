import {Readout, HudLine, Stage, Wankel, Wheel, mat, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Mazda MX-30 R-EV: rotary -> generator -> battery -> motor -> wheel, along one row.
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

const CHAIN: V3[] = [[-5.4, 2.8, 0.6], [-2.2, 2.8, 0.6], [1.2, 2.8, 0.6], [4.4, 2.8, 0.6]];
const Mech = ({k, q, p, sec}: M) => (
	<>
		<group position={[-6.5, 0, 0]} scale={0.6}>
			<Wankel theta={q * 12} flame={k >= 1 && k <= 5 ? 0.6 : 0} position={[0, 4.5, 0]} />
		</group>
		<mesh position={[-3, 2.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
			<cylinderGeometry args={[0.8, 0.8, 1.8, 24]} />
			<meshStandardMaterial {...mat.brass} emissive="#ffaa30" emissiveIntensity={k === 3 ? 0.7 : 0.1} />
		</mesh>
		<mesh position={[0.2, 2.8, 0]} castShadow>
			<boxGeometry args={[2.2, 1.4, 1.6]} />
			<meshStandardMaterial color="#2c8f5a" emissive="#33ff99" emissiveIntensity={k === 3 ? 0.5 : 0.15} roughness={0.4} />
		</mesh>
		<mesh position={[3.4, 2.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
			<cylinderGeometry args={[0.9, 0.9, 1.8, 24]} />
			<meshStandardMaterial {...mat.steel} emissive="#40c0ff" emissiveIntensity={k === 2 ? 0.7 : 0.1} />
		</mesh>
		<Wheel r={1.4} angle={-q * 14} position={[6.4, 1.4, 0]} />
		{k >= 2 && <HudLine path={CHAIN} grow={Math.min(1, p * 2)} r={0.08} arrow />}
	</>
);

const CFG: Cfg[] = [{"a": [[0, 6, 30], [0, 3, 0]], "b": [[-5, 5, 12], [-5.5, 3, 0]], "at": [-6.5, 5, 0], "en": "Mazda MX-30 R-EV", "id": "Mazda MX-30 R-EV"}, {"a": [[-3, 6, 24], [-4, 3, 0]], "b": [[-6, 5, 10], [-6.5, 3, 0]], "at": [-6.5, 5.5, 0], "en": "830cc single rotor", "id": "Rotari 830cc"}, {"a": [[6, 5, 18], [4, 2.8, 0]], "b": [[5, 4, 10], [4.2, 2.8, 0]], "at": [3.4, 4.2, 0], "en": "125 kW motor drives", "id": "Motor 125 kW menggerakkan"}, {"a": [[-1, 5, 20], [-2, 2.8, 0]], "b": [[-3, 4, 9], [-2.5, 2.8, 0]], "at": [0.2, 4, 0], "en": "Generator charges battery", "id": "Generator isi baterai", "slow": [0.3, 0.8]}, {"a": [[-1, 6, 28], [0, 2.8, 0]], "b": [[2, 4, 13], [0.5, 2.8, 0]], "at": [0.2, 4, 0], "en": "Feeds motor directly", "id": "Suplai motor langsung"}, {"a": [[0, 6, 30], [0, 3, 0]], "b": [[6, 4, 14], [3.4, 2.8, 0]], "at": [3.4, 4.2, 0], "en": "Like a kickdown", "id": "Seperti kickdown"}, {"a": [[0, 6, 30], [0, 3, 0]], "b": [[0, 6, 28], [0, 3, 0]], "at": [0, 4, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 062'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 062']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
