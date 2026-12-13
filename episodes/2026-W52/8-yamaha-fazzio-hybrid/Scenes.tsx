import {interpolate} from 'remotion';
import {type CamKey, Engine, HudLine, Readout, Stage, cycleState, mat, pullBack, ringPath, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Yamaha Fazzio Hybrid: the Smart Motor Generator (SMG) on the crankshaft starts the engine and charges the battery;
// pulling away from a stop it works as an electric motor and helps push the crank for 3 seconds (Electric Power Assist
// Start), powered by the scooter's normal battery, no extra hybrid pack. It also stops the engine at red lights and
// restarts it quietly on the throttle. The SMG is drawn like the ACG: copper coils inside a bell of magnets.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);
const Y = 3.2;
const BATT: V3 = [-3.4, 1.0, 0];
const WHOLE: V3 = [7.8, 4.4, 12];
const ENGINE_AT: V3 = [0, 2.6, 0];
const feed: V3[] = [[BATT[0] + 0.45, BATT[1] + 0.9, 0], [BATT[0] + 1.2, Y - 1, 0.4], [-1.3, Y - 0.8, 0.6]];

/** The SMG, axle along z: copper stator coils inside a spinning bell of magnets. `power` 0..1 lights the coils
 * (starting), `gen` 0..1 lights the magnets' field lines (generating). Parts: coils, magnets, crank. */
const Acg = ({spin, power = 0, focus, open = 0}: {spin: number; power?: number; focus?: string[]; open?: number}) => {
	const root = useFocus(focus);
	return (
		<group ref={root} position={[0, Y, 0]}>
			<group userData={{part: 'crank'}}>
				<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
					<cylinderGeometry args={[0.22, 0.22, 4.2, 24]} />
					<meshStandardMaterial {...mat.steel} />
				</mesh>
			</group>
			<group userData={{part: 'coils'}}>
				{Array.from({length: 12}, (_, i) => {
					const a = (i / 12) * Math.PI * 2;
					return (
						<mesh key={i} position={[Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0]} rotation={[0, 0, a]} castShadow>
							<boxGeometry args={[0.55, 0.3, 0.7]} />
							<meshStandardMaterial color="#b87333" metalness={0.9} roughness={0.35} emissive="#ff9a3c" emissiveIntensity={power * 1.6} />
						</mesh>
					);
				})}
				<mesh rotation={[Math.PI / 2, 0, 0]}>
					<cylinderGeometry args={[0.6, 0.6, 0.6, 32]} />
					<meshStandardMaterial {...mat.dark} />
				</mesh>
			</group>
			{/* the bell slides back along z (open) to show the coils inside */}
			<group userData={{part: 'magnets'}} position={[0, 0, open * 1.6]} rotation={[0, 0, spin]}>
				<mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
					<cylinderGeometry args={[1.9, 1.9, 0.9, 56, 1, true]} />
					<meshStandardMaterial {...mat.dark} side={2} />
				</mesh>
				<mesh position={[0, 0, 0.47]} rotation={[Math.PI / 2, 0, 0]} castShadow>
					<cylinderGeometry args={[1.9, 1.9, 0.08, 56]} />
					<meshPhysicalMaterial color="#d6ecf0" transparent opacity={0.25} roughness={0.05} clearcoat={1} depthWrite={false} />
				</mesh>
				{Array.from({length: 8}, (_, i) => {
					const a = (i / 8) * Math.PI * 2;
					return (
						<mesh key={i} position={[Math.cos(a) * 1.68, Math.sin(a) * 1.68, 0]} rotation={[0, 0, a]} castShadow>
							<boxGeometry args={[0.3, 1.1, 0.8]} />
							<meshStandardMaterial color={i % 2 ? '#c0392b' : '#2f6fb3'} metalness={0.3} roughness={0.4} />
						</mesh>
					);
				})}
			</group>
		</group>
	);
};

const Battery = () => (
	<group position={BATT}>
		<mesh castShadow receiveShadow>
			<boxGeometry args={[1.6, 1.4, 1]} />
			<meshStandardMaterial color="#26282c" roughness={0.6} />
		</mesh>
		{[-0.45, 0.45].map((x, i) => (
			<mesh key={x} position={[x, 0.8, 0]}>
				<cylinderGeometry args={[0.12, 0.12, 0.2, 16]} />
				<meshStandardMaterial color={i ? '#c0392b' : '#2f3a46'} metalness={0.6} roughness={0.3} />
			</mesh>
		))}
	</group>
);

/** No model of the Fazzio yet (CLAUDE.md: never put its name on a scooter that doesn't look like it), so the wide shots
 * show its power unit: the engine with the Smart Motor Generator beside it. `x` slides it (pulling away). */
const Glass = ({sec, rpm = 600, x = 0}: {sec: number; rpm?: number; x?: number}) => (
	<group position={[x, 0, 0]}>
		<group scale={0.55}>
			<Engine s={rpm ? cycleState(sec * rpm, sec) : {crank: 0, gas: '#3a4150'}} valves={false} />
		</group>
		<group position={[2.4, 1.6 - Y * 0.6, 0]} scale={0.6}>
			<Acg spin={(sec * rpm) / 60} open={1} />
		</group>
	</group>
);

/** A traffic light at the kerb: `red` 0..1. */
const Light = ({red}: {red: number}) => (
	<group position={[4.5, 0, -3]}>
		<mesh position={[0, 2.5, 0]} castShadow>
			<cylinderGeometry args={[0.1, 0.1, 5, 12]} />
			<meshStandardMaterial {...mat.dark} />
		</mesh>
		<mesh position={[0, 5.4, 0]} castShadow>
			<boxGeometry args={[0.7, 1.8, 0.6]} />
			<meshStandardMaterial {...mat.dark} />
		</mesh>
		<mesh position={[0, 5.9, 0.31]}>
			<sphereGeometry args={[0.22, 16, 16]} />
			<meshStandardMaterial color="#ff3b30" emissive="#ff3b30" emissiveIntensity={red * 3} />
		</mesh>
		<mesh position={[0, 4.9, 0.31]}>
			<sphereGeometry args={[0.22, 16, 16]} />
			<meshStandardMaterial color="#34c759" emissive="#34c759" emissiveIntensity={(1 - red) * 3} />
		</mesh>
	</group>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3.4, 0]},
		{t: 0.45, pos: [7, 4.2, 11], look: [0, 3.4, 0]},
		{t: 0.48, pos: [4.5, Y + 2.2, 7], look: [0, Y, 0], cut: true},
		{t: 1, pos: [3.8, Y + 1.8, 6.2], look: [0, Y, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.48 ? <Glass sec={sec} /> : <Acg spin={sec * 6} power={1} open={1} focus={['coils']} />}</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Yamaha Fazzio Hybrid" from={0.04} to={0.45} />
			<Readout label={lang === 'id' ? 'BANTUAN LISTRIK' : 'ELECTRIC BOOST'} from={3} to={3} unit={lang === 'id' ? 'detik' : 'seconds'} at={[0.5, 0.6]} />
		</>
	);
};

const Smg = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-5, Y + 3, 8], look: [-1, Y - 0.6, 0]},
		{t: 0.5, pos: [-4.4, Y + 2.6, 7], look: [-1, Y - 0.6, 0]},
		{t: 0.53, pos: [2.6, Y + 2.4, 6.4], look: [0, Y, 0.8], cut: true},
		{t: 1, pos: [2.2, Y + 2.1, 5.8], look: [0, Y, 0.8]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Acg spin={sec * 4} open={interpolate(p, [0.5, 0.8], [0, 1], clamp)} focus={['magnets']} />
				<Battery />
				<HudLine path={[...feed].reverse()} grow={interpolate(p, [0.1, 0.45], [0, 1], clamp)} arrow />
			</Stage>
			<Callout cam={cam} at={[0, Y + 1.9, 0]} label="Smart Motor Generator" from={0.08} to={0.5} />
			<Callout cam={cam} at={[0, Y + 0.3, 1.6]} label={lang === 'id' ? 'Di kruk as' : 'On the crankshaft'} from={0.56} to={0.98} />
		</>
	);
};

const PullAway = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-4.6, Y + 2.2, 7], look: [-1.2, Y - 0.6, 0]},
		{t: 0.5, pos: [-4.2, Y + 2, 6.4], look: [-1.2, Y - 0.6, 0]},
		{t: 0.53, pos: [1.6, Y + 1.2, 4.6], look: [0, Y, 0.3], cut: true},
		{t: 1, pos: [1.3, Y + 1, 4.1], look: [0, Y, 0.3]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Acg spin={sec * 8} power={1} open={1} focus={['coils']} />
				<Battery />
				<HudLine path={feed} grow={interpolate(p, [0.05, 0.4], [0, 1], clamp)} arrow />
			</Stage>
			<Callout cam={cam} at={[BATT[0], BATT[1] + 0.8, 0]} label={lang === 'id' ? 'Listrik masuk' : 'Power in'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[0.95, Y, 0.35]} label={lang === 'id' ? 'Jadi motor listrik' : 'Now an electric motor'} from={0.56} to={0.98} />
		</>
	);
};

const Assist = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.15, 0.8, 0.35);
	const cam = pb([
		{t: 0, pos: [1.8, Y + 1.6, 5], look: [0, Y, 0.3]},
		{t: 0.45, pos: [1.5, Y + 1.4, 4.5], look: [0, Y, 0.3]},
		{t: 0.48, pos: [-2.6, Y + 1.4, 5], look: [0, Y, 0.3], cut: true},
		{t: 1, pos: [-2.3, Y + 1.3, 4.5], look: [0, Y, 0.3]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Acg spin={r.q * 40} power={1 - r.q * 0.8} open={1} focus={['coils', 'crank']} />
				<HudLine path={ringPath([0, Y, 0.9], 1.9, true)} closed r={0.035} grow={r.q} />
			</Stage>
			<Readout label={lang === 'id' ? 'BANTUAN' : 'ASSIST'} from={3} to={0} decimals={1} unit={lang === 'id' ? 'detik' : 'seconds'} at={[0.1, 0.95]} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const NoPack = ({lang}: SceneProps) => {
	const {sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-2.4, 3.4, 5], look: BATT},
		{t: 0.5, pos: [-2.6, 3.2, 4.4], look: BATT},
		{t: 0.53, pos: [-6.6, 3.2, 3], look: BATT, cut: true},
		{t: 1, pos: [-6.2, 3, 2.7], look: BATT},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Acg spin={sec * 4} />
				<Battery />
			</Stage>
			<Callout cam={cam} at={[BATT[0], BATT[1] + 0.8, 0]} label={lang === 'id' ? 'Aki biasa' : 'The normal battery'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[BATT[0], BATT[1] + 0.8, 0]} label={lang === 'id' ? 'Tanpa baterai hybrid' : 'No hybrid pack'} from={0.56} to={0.98} />
		</>
	);
};

const RedLight = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const running = p < 0.3 || p > 0.75;
	const cam = pb([
		{t: 0, pos: [7.4, 4.6, 11], look: [1, 3.4, -1]},
		{t: 1, pos: [6.6, 4.4, 10], look: [1, 3.4, -1]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Glass sec={sec} rpm={running ? 700 : 0} x={p > 0.75 ? (p - 0.75) * 6 : 0} />
				<Light red={p < 0.75 ? 1 : 0} />
			</Stage>
			<Callout cam={cam} at={ENGINE_AT} label={lang === 'id' ? 'Mesin mati' : 'Engine off'} from={0.32} to={0.72} />
			<Callout cam={cam} at={ENGINE_AT} label={lang === 'id' ? 'Nyala lagi, senyap' : 'Quiet restart'} from={0.78} to={0.99} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-7.8, 4.4, 12], look: [0, 3.4, 0]}, {t: 1, pos: [-9, 4.8, 13.5], look: [0, 3.4, 0]}])}>
				<Glass sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 044'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 044']}} />
		</>
	);
};

export default [Hook, Smg, PullAway, Assist, NoPack, RedLight, Finale];
