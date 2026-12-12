import {Readout, Engine, Gear, HudLine, Rod, Stage, Wheel, cycleState, mat, useScene, type CamKey} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Benz Patent-Motorwagen: a three-wheeler schematic (one front wheel, two rear, a small engine) and a pharmacy bottle.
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

const Trike = ({k, p, sec}: {k: number; p: number; sec: number}) => (
	<group>
		<Wheel r={1.1} angle={-p * 8} position={[3.2, 1.1, 0]} />
		<Wheel r={1.3} angle={-p * 8} position={[-2.4, 1.3, 1.8]} />
		<Wheel r={1.3} angle={-p * 8} position={[-2.4, 1.3, -1.8]} />
		<Rod from={[3.2, 1.1, 0]} to={[1.6, 2.6, 0]} r={0.12} material={mat.brass} />
		<Rod from={[1.6, 2.6, 0]} to={[-2.4, 1.6, 1.8]} r={0.14} material={mat.dark} />
		<Rod from={[1.6, 2.6, 0]} to={[-2.4, 1.6, -1.8]} r={0.14} material={mat.dark} />
		<mesh position={[0.6, 3.3, 0]} castShadow>
			<boxGeometry args={[2.2, 0.35, 1.8]} />
			<meshStandardMaterial {...mat.brass} />
		</mesh>
		<group position={[-1.8, 2.4, 0]} scale={0.38}>
			<Engine s={cycleState(p * 2160, sec)} valves={false} />
		</group>
		<mesh position={[-2.4, 1.3, 2.5]} castShadow>
			<boxGeometry args={[0.8, 1.6, 0.25]} />
			<meshStandardMaterial color="#9a6a3a" roughness={0.9} emissive="#ff8a20" emissiveIntensity={k === 3 || k === 4 ? 0.6 : 0} />
		</mesh>
		<Gear r={0.5} teeth={10} width={0.25} angle={p * 6} position={[-2.4, 1.3, 2.1]} />
	</group>
);
const Mech = ({k, p, sec}: M) => (
	<>
		<Trike k={k} p={p} sec={sec} />
		<group position={[-9, 0, 0]}>
			<mesh position={[0, 1.8, 0]} castShadow>
				<boxGeometry args={[3, 3.6, 2.6]} />
				<meshStandardMaterial color="#cdbd9a" roughness={0.8} />
			</mesh>
			<mesh position={[0, 2, 1.4]} castShadow>
				<cylinderGeometry args={[0.35, 0.35, 1, 16]} />
				<meshStandardMaterial color="#d98a1f" roughness={0.3} emissive="#a35a00" emissiveIntensity={k === 2 ? 0.9 : 0.2} />
			</mesh>
		</group>
		{k === 2 && <HudLine path={[[-9, 2.6, 1.4], [-6, 3.4, 1.4], [-3, 3.1, 0.4], [-1.8, 3, 0]]} grow={Math.min(1, p * 2)} r={0.08} arrow />}
	</>
);

const CFG: Cfg[] = [{"a": [[-3, 6, 24], [-3, 2, 0]], "b": [[-8, 4, 12], [-9, 2, 0.5]], "at": [-9, 4.2, 0], "en": "Wiesloch, 1888", "id": "Wiesloch, 1888"}, {"a": [[4, 5, 14], [0, 2, 0]], "b": [[8, 4, 9], [2, 2, 0]], "at": [1, 3.6, 0], "en": "Patent-Motorwagen", "id": "Patent-Motorwagen"}, {"a": [[-4, 5, 17], [-5, 2, 0]], "b": [[-10, 3.5, 8], [-9, 2, 0.5]], "at": [-9, 3.4, 0], "en": "Ligroin from a pharmacy", "id": "Ligroin dari apotek", "slow": [0.3, 0.7]}, {"a": [[-2, 4, 12], [-2.4, 1.4, 1.5]], "b": [[-4, 3, 8], [-2.4, 1.3, 2.4]], "at": [-2.4, 2.6, 2.5], "en": "Leather on brake block", "id": "Kulit di blok rem"}, {"a": [[-6, 3, 9], [-2.4, 1.3, 2.4]], "b": [[-1, 3.5, 7], [-2.4, 1.3, 2.4]], "at": [-2.4, 2.6, 2.5], "en": "First brake lining", "id": "Kampas rem pertama"}, {"a": [[2, 5, 14], [-2.4, 1.6, 1.5]], "b": [[1, 4, 9], [-2.4, 1.4, 2]], "at": [-2.4, 2.4, 2.1], "en": "Chain repaired", "id": "Rantai diperbaiki"}, {"a": [[4, 5, 14], [-2, 2, 0]], "b": [[3, 5, 13], [-2, 2, 0]], "at": [0, 3, 0], "en": "", "id": ""}];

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
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'HISTORY LAB', 'No. 060'], id: ['BONGKAR PASANG', 'LAB SEJARAH', 'No. 060']}} />
		</>
	);
};

const S = (i: number) => ({lang}: SceneProps) => <Scene i={i} lang={lang} />;
export default [S(0), S(1), S(2), S(3), S(4), S(5), Finale];
