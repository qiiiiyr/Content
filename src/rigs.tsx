import {Engine, EngineBank, Clutch, Gear, HudLine, Pulley, Turbo, Wheel, cycleState, mat, ringPath} from './stage';

// Schematic rigs for the W53 batch: one mechanism per kind, centred on the origin, no vehicle body (CLAUDE.md: never
// label a look-alike vehicle with a product's name). `act` 0..1 runs through the scene (slow motion already applied).
type V3 = [number, number, number];
export type RigKind = 'engine' | 'bank4' | 'vtwin' | 'turbo' | 'clutch' | 'pulley' | 'planet' | 'shell' | 'transverse';
export const LOOK: Record<RigKind, V3> = {
	engine: [0, 4.2, 0], bank4: [0, 3, 0], vtwin: [0, 3.6, 0], turbo: [0, 3, 0], clutch: [0, 3, 0], pulley: [0, 3.2, 0],
	planet: [0, 3, 0], shell: [0, 2.8, 0], transverse: [0, 2.8, 0],
};
/** Three callout anchors per rig. */
export const ANCHOR: Record<RigKind, V3[]> = {
	engine: [[0, 4.4, 1.1], [-0.9, 6.6, 1], [0, 1.6, 1.1]],
	bank4: [[0, 3.4, -2], [0, 3.4, 0], [0, 3.4, 2]],
	vtwin: [[-1.2, 5.4, 0.6], [1.2, 5.4, 0.6], [0, 1.6, 1.2]],
	turbo: [[-1.5, 3, 0.8], [1.5, 3, 0.8], [0, 4.7, 0]],
	clutch: [[0, 3, 1], [0, 4.4, 0.4], [0, 1.6, 0.4]],
	pulley: [[-2.4, 3.2, 0.6], [2.4, 3.2, 0.6], [0, 5, 0]],
	planet: [[0, 3, 0.7], [1.5, 3, 0.7], [0, 5.3, 0.4]],
	shell: [[0.6, 4, 1], [-2.2, 3.4, 1], [-2.7, 1.3, 1]],
	transverse: [[0, 5.2, 0.6], [0, 1.3, 1.1], [3.4, 0.3, 2]],
};
const capsule = (c1: V3, r1: number, c2: V3, r2: number): V3[] => {
	const pts: V3[] = [];
	for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + (i / 12) * Math.PI; pts.push([c1[0] + r1 * Math.cos(a), c1[1] + r1 * Math.sin(a), 0]); }
	for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI; pts.push([c2[0] + r2 * Math.cos(a), c2[1] + r2 * Math.sin(a), 0]); }
	return pts;
};

export const Rig = ({kind, act, sec, focus, explode = 0, mode = 0}: {kind: RigKind; act: number; sec: number; focus?: string[]; explode?: number; mode?: number}) => {
	switch (kind) {
		case 'engine':
			return <Engine s={cycleState(mode ? act * 720 : sec * 420, sec)} focus={focus} explode={explode} injector={mode === 2} />;
		case 'bank4':
			return <EngineBank n={4} crank={sec * 500} sec={sec} scale={0.45} focus={focus} />;
		case 'vtwin':
			return <EngineBank n={2} vee={45} crank={sec * 300} offsets={[0, 315]} sec={sec} scale={0.8} focus={focus} />;
		case 'turbo':
			return <Turbo spin={sec * (8 + act * 26)} heat={0.3 + act * 0.6} wastegate={mode ? act : 0} position={[0, 3, 0]} />;
		case 'clutch':
			return <Clutch release={1 - act} engine={sec * (4 + act * 30)} disc={sec * (4 + act * 30) * act} heat={0.1 + act * 0.3} position={[0, 3, 0]} />;
		case 'pulley': {
			const a: V3 = [-2.4, 3.2, 0], b: V3 = [2.4, 3.2, 0];
			return (
				<>
					<Pulley r={1.7} angle={-sec * 3} xray position={a} />
					<Pulley r={1.1} angle={sec * 3 * 1.55} xray position={b} />
					<HudLine path={capsule(a, 1.75, b, 1.15)} closed grow={Math.min(1, 0.35 + act)} r={0.06} />
				</>
			);
		}
		case 'planet': {
			const s = sec * 1.2 * (mode ? 0.35 : 1);
			const orbit = mode ? sec * 0.5 : 0;
			return (
				<group position={[0, 3, 0]}>
					<Gear r={0.9} teeth={12} width={0.5} angle={s} material={mat.brass} />
					{[0, 1, 2].map((i) => {
						const t = orbit + (i * Math.PI * 2) / 3;
						return <Gear key={i} r={0.55} teeth={8} width={0.5} angle={-s * 1.6 + 0.3 * i} material={mat.steel} position={[Math.cos(t) * 1.45, Math.sin(t) * 1.45, 0]} />;
					})}
					<HudLine path={ringPath([0, 0, 0], 2.25, false)} closed r={0.07} />
				</group>
			);
		}
		case 'shell':
			return (
				<group>
					<mesh position={[0.4, 2.8, 0]} castShadow>
						<boxGeometry args={[5.4, 2.4, 1.6]} />
						<meshStandardMaterial {...mat.steel} transparent opacity={0.3} emissive="#ff8a2a" emissiveIntensity={focus?.includes('body') ? 0.5 : 0} />
					</mesh>
					<mesh position={[3.2, 3.6, 0]} rotation={[0, 0, -0.25]} castShadow>
						<boxGeometry args={[0.35, 3.2, 1.7]} />
						<meshStandardMaterial {...mat.steel} transparent opacity={0.35} />
					</mesh>
					<group position={[-2.2, 2.4, 0.2]} scale={0.3}><Engine s={cycleState(sec * 500, sec)} focus={focus?.includes('engine') ? undefined : ['crank']} /></group>
					<Wheel r={1.3} angle={-sec * 3} position={[-2.7, 1.3, 0]} />
					<Wheel r={1.1} angle={-sec * 3} position={[3.4, 1.1, 0]} />
				</group>
			);
		case 'transverse':
			return (
				<group>
					<group position={[0, 3.4, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.6}><Engine s={cycleState(sec * 420, sec)} /></group>
					<mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[4.4, 0.5, 2.2]} /><meshStandardMaterial {...mat.dark} /></mesh>
					<Gear r={1.0} teeth={20} width={0.5} angle={sec * 1.5} position={[-0.9, 1.3, 0]} material={mat.brass} />
					<Gear r={0.7} teeth={14} width={0.5} angle={-sec * 2.1} position={[0.9, 1.3, 0]} material={mat.steel} />
					<HudLine path={[[-4.2, 0.08, -2.6], [4.2, 0.08, -2.6], [4.2, 0.08, 2.6], [-4.2, 0.08, 2.6]]} closed grow={Math.min(1, 0.2 + act)} r={0.06} />
				</group>
			);
	}
};
