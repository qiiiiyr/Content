import {interpolate} from 'remotion';
import {type CamKey, Engine, GlbModel, Gear, HudLine, Stage, cycleState, mat, pullBack, ringPath, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Honda ACG starter (Vario, BeAT eSP): the alternator on the crank doubles as the starter motor. A ring of magnets
// (the rotor bell) turns around copper coils; fed by the battery the coils pull the magnets round, once the engine runs
// the magnets make power in the same coils. Old scooters used a separate motor whose gear slid into a big crank gear.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const Y = 3.2; // crank axis height of the close-up set
const BATT: V3 = [-3.4, 1.0, 0];

/** The ACG, axle along z: copper stator coils inside a spinning bell of magnets. `power` 0..1 lights the coils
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

/** The Honda Vario (generated model public/models/honda-vario.glb) as glass, with the running engine inside. */
const GlassScooter = ({sec, rpm = 600}: {sec: number; rpm?: number}) => (
	<GlbModel url="models/honda-vario.glb" height={5.5} opacity={0.38}>
		<group position={[0, 1.5, -1.2]} scale={0.3}>
			<Engine s={cycleState(sec * rpm, sec)} valves={false} />
		</group>
	</GlbModel>
);
const ENGINE_AT: V3 = [0, 2.2, -1.2];
const WHOLE: V3 = [10.1, 4.9, 15.6];
// close shots of a 4-wide part need more room than the default pull-back
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3.4, 0]},
		{t: 0.45, pos: [8, 4.6, 11.5], look: [0, 3.4, 0]},
		{t: 0.48, pos: [4.5, Y + 2.2, 7], look: [0, Y, 0], cut: true},
		{t: 1, pos: [3.8, Y + 1.8, 6.2], look: [0, Y, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.48 ? <GlassScooter sec={sec} /> : <Acg spin={sec * 6} focus={['magnets', 'coils']} />}</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Honda Vario" from={0.04} to={0.45} />
			<Callout cam={cam} at={[1.2, Y + 1.4, 0.5]} label={lang === 'id' ? 'Tanpa dinamo starter' : 'No starter motor'} from={0.54} to={0.98} />
		</>
	);
};

const OldStarter = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const slide = interpolate(p, [0.1, 0.35], [1.6, 0], clamp);
	const turning = p > 0.35 ? (p - 0.35) * 14 : 0;
	const cam = pb([
		{t: 0, pos: [5, Y + 2.5, 7.5], look: [1.2, Y, 0]},
		{t: 0.5, pos: [4.4, Y + 2.2, 6.8], look: [1.2, Y, 0]},
		{t: 0.53, pos: [2.6, Y + 0.6, 4.2], look: [2.2, Y, 0], cut: true},
		{t: 1, pos: [2.4, Y + 0.5, 3.8], look: [2.2, Y, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Gear r={1.8} teeth={36} angle={-turning * 0.28 + sec * 0.02} position={[0, Y, 0]} material={mat.steel} />
				<Gear r={0.5} teeth={10} angle={turning} position={[2.5, Y, slide]} />
				{p > 0.36 && p < 0.5 && <pointLight position={[2.1, Y, 0.8]} color="#fff2b0" intensity={30} distance={4} />}
			</Stage>
			<Callout cam={cam} at={[2.5, Y + 0.5, slide]} label={lang === 'id' ? 'Gigi starter' : 'Starter gear'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[2.0, Y, 0.2]} label={lang === 'id' ? 'Bletak!' : 'Clack!'} from={0.56} to={0.98} />
		</>
	);
};

const Alternator = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-5, Y + 3, 8], look: [0, Y, 0]},
		{t: 0.5, pos: [-4.4, Y + 2.6, 7], look: [0, Y, 0]},
		{t: 0.53, pos: [3.6, Y + 1.4, 6], look: [0, Y, 0.4], cut: true},
		{t: 1, pos: [3.2, Y + 1.2, 5.4], look: [0, Y, 0.4]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Acg spin={sec * 4} />
				<Battery />
				<HudLine path={[[BATT[0] + 0.45, BATT[1] + 0.9, 0], [BATT[0] + 1.2, Y - 1, 0.4], [-1.3, Y - 0.8, 0.6]]} grow={interpolate(p, [0.55, 0.9], [0, 1], clamp)} arrow />
			</Stage>
			<Callout cam={cam} at={[0, Y + 1.9, 0]} label="ACG" from={0.08} to={0.5} />
			<Callout cam={cam} at={[BATT[0], BATT[1] + 0.7, 0]} label={lang === 'id' ? 'Ngecas aki' : 'Charges the battery'} from={0.56} to={0.98} />
		</>
	);
};

const Inside = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const open = interpolate(p, [0.05, 0.35], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [2.6, Y + 2.4, 6.4], look: [0, Y, 0.8]},
		{t: 0.5, pos: [2.2, Y + 2.1, 5.8], look: [0, Y, 0.8]},
		{t: 0.53, pos: [-2.4, Y + 1.2, 5.4], look: [0, Y, 0.4], cut: true},
		{t: 1, pos: [-2.1, Y + 1.1, 4.9], look: [0, Y, 0.4]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Acg spin={sec * 2} open={open} focus={p < 0.5 ? ['magnets'] : ['coils']} />
			</Stage>
			<Callout cam={cam} at={[0, Y + 1.7, open * 1.6]} label={lang === 'id' ? 'Magnet di kruk as' : 'Magnets on the crank'} from={0.1} to={0.48} />
			<Callout cam={cam} at={[0.95, Y, 0.35]} label={lang === 'id' ? 'Kumparan tembaga' : 'Copper coils'} from={0.56} to={0.98} />
		</>
	);
};

const Start = ({lang}: SceneProps) => {
	const {p} = useScene();
	const r = ramp(p, 0.3, 0.75, 0.3);
	const power = interpolate(p, [0.1, 0.2], [0, 1], clamp);
	const spin = Math.max(0, r.q - 0.15) * 26;
	const cam = pb([
		{t: 0, pos: [-4.6, Y + 2.2, 7], look: [-1.2, Y - 0.6, 0]},
		{t: 0.28, pos: [-4.2, Y + 2, 6.4], look: [-1.2, Y - 0.6, 0]},
		{t: 0.3, pos: [1.6, Y + 1.2, 4.6], look: [0, Y, 0.3], cut: true},
		{t: 1, pos: [1.3, Y + 1, 4.1], look: [0, Y, 0.3]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Acg spin={spin} power={power} open={1} focus={['coils']} />
				<Battery />
				<HudLine path={[[BATT[0] + 0.45, BATT[1] + 0.9, 0], [BATT[0] + 1.2, Y - 1, 0.4], [-1.3, Y - 0.8, 0.6]]} grow={interpolate(p, [0.02, 0.2], [0, 1], clamp)} arrow />
				<HudLine path={ringPath([0, Y, 0.9], 1.9, true)} closed r={0.035} grow={interpolate(r.q, [0.3, 0.7], [0, 1], clamp)} />
			</Stage>
			<Callout cam={cam} at={[BATT[0], BATT[1] + 0.8, 0]} label={lang === 'id' ? 'Listrik aki' : 'Battery power'} from={0.05} to={0.28} />
			<Callout cam={cam} at={[0, Y + 1.7, 1.6]} label={lang === 'id' ? 'Magnet ketarik' : 'Magnets pulled round'} from={0.4} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Generate = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [0.5, Y + 2.6, 7.5], look: [-1.2, Y - 0.6, 0]},
		{t: 0.5, pos: [0, Y + 2.4, 6.8], look: [-1.2, Y - 0.6, 0]},
		{t: 0.53, pos: WHOLE, look: [0, 3.4, 0], cut: true},
		{t: 1, pos: [10, 5.4, 14], look: [0, 3.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? (
					<>
						<Acg spin={sec * 9} open={1} focus={['magnets']} />
						<Battery />
						<HudLine path={[[-1.3, Y - 0.8, 0.6], [BATT[0] + 1.2, Y - 1, 0.4], [BATT[0] + 0.45, BATT[1] + 0.9, 0]]} grow={interpolate(p, [0.1, 0.4], [0, 1], clamp)} arrow />
					</>
				) : (
					<GlassScooter sec={sec} rpm={1800} />
				)}
			</Stage>
			<Callout cam={cam} at={[-1.8, Y - 0.8, 0.5]} label={lang === 'id' ? 'Bikin listrik' : 'Making power'} from={0.15} to={0.5} />
			<Callout cam={cam} at={ENGINE_AT} label={lang === 'id' ? 'Mesin hidup' : 'Engine running'} from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pullBack([{t: 0, pos: [-9, 5, 13], look: [0, 3.4, 0]}, {t: 1, pos: [-10.5, 5.6, 15], look: [0, 3.4, 0]}])}>
				<GlassScooter sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 037'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 037']}} />
		</>
	);
};

export default [Hook, OldStarter, Alternator, Inside, Start, Generate, Finale];
