import {Readout, HudLine, Stage, Wheel, mat, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Ford's moving line: bare chassis (frame and four wheels) glide past fixed worker stations; frames move, stations do not.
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

const Chassis = ({x, hot}: {x: number; hot: boolean}) => (
	<group position={[x, 0.7, 0]} scale={0.7}>
		<mesh position={[0, 0.9, 0]} castShadow>
			<boxGeometry args={[4.4, 0.35, 1.8]} />
			<meshStandardMaterial {...mat.dark} emissive="#ff8a20" emissiveIntensity={hot ? 0.7 : 0} />
		</mesh>
		<mesh position={[1.5, 1.6, 0]} castShadow>
			<boxGeometry args={[1.4, 1, 1.2]} />
			<meshStandardMaterial {...mat.brass} />
		</mesh>
		{[-1.6, 1.6].map((px) => [-1, 1].map((pz) => <Wheel key={`${px}${pz}`} r={0.9} position={[px, 0.9, pz * 1.1]} />))}
	</group>
);
const Mech = ({k, q, p, focus}: M) => {
	const off = k === 0 ? 0 : q * 6;
	return (
		<>
			<mesh position={[0, 0.05, 0]} receiveShadow>
				<boxGeometry args={[26, 0.1, 3.6]} />
				<meshStandardMaterial color="#3a342c" roughness={0.9} />
			</mesh>
			{[0, 1, 2, 3, 4].map((i) => ((i * 6 + off) % 30) - 12).map((x, i) => (
				<Chassis key={i} x={k === 0 ? [-9, -3, 3, 9][i] ?? 99 : x} hot={k === 4 && Math.abs(x) < 3} />
			))}
			{[-6, 0, 6].map((x) => (
				<group key={x} position={[x, 0, -2.6]}>
					<mesh position={[0, 1.1, 0]} castShadow>
						<cylinderGeometry args={[0.35, 0.35, 2.2, 16]} />
						<meshStandardMaterial {...mat.steel} />
					</mesh>
					<mesh position={[0, 2.5, 0]} castShadow>
						<sphereGeometry args={[0.38, 16, 16]} />
						<meshStandardMaterial {...mat.brass} />
					</mesh>
				</group>
			))}
			{k === 3 && <HudLine path={[[-12, 1.2, 1.6], [-4, 1.2, 1.6], [4, 1.2, 1.6], [12, 1.2, 1.6]]} grow={Math.min(1, p * 2)} r={0.08} arrow />}
		</>
	);
};

const CFG: Cfg[] = [{"a": [[2, 7, 20], [0, 1.4, 0]], "b": [[-6, 4.5, 9], [-4, 1.4, 0]], "at": [0, 2.2, 0], "en": "Model T chassis", "id": "Sasis Model T"}, {"a": [[0, 8, 22], [0, 1.4, 0]], "b": [[5, 3.5, 12], [1, 1.2, 0]], "at": [3, 2.4, 0], "en": "One car every 93 min", "id": "Satu mobil tiap 93 menit", "slow": [0.4, 0.8]}, {"a": [[8, 6, 16], [0, 1.4, 0]], "b": [[-8, 5, 15], [-6, 2, -2.6]], "at": [0, 2.4, 0], "en": "The car moves", "id": "Mobil yang bergerak"}, {"a": [[-4, 5, 14], [-2, 1.4, 0]], "b": [[-9, 3.5, 10], [-8, 1.2, 1.6]], "at": [-8, 1.5, 1.6], "en": "Rope and windlass", "id": "Tali dan winch"}, {"a": [[-2, 5, 12], [-6, 1.8, -2.6]], "b": [[2, 4, 11], [0, 1.6, -1]], "at": [-6, 3, -2.6], "en": "One small job", "id": "Satu tugas kecil"}, {"a": [[0, 8, 22], [0, 1.4, 0]], "b": [[10, 5, 14], [6, 1.6, 0]], "at": [6, 3, 0], "en": "Line sets the pace", "id": "Lintasan atur ritme"}, {"a": [[2, 7, 20], [0, 1.4, 0]], "b": [[0, 8, 22], [0, 1.4, 0]], "at": [0, 2.2, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'HISTORY LAB', 'No. 053'], id: ['BONGKAR PASANG', 'LAB SEJARAH', 'No. 053']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
