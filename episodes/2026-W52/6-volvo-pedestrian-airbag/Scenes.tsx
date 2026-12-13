import type {ReactNode} from 'react';
import {interpolate} from 'remotion';
import {Car, type CamKey, HudLine, Readout, Stage, mat, pullBack, ringPath, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Volvo V40 pedestrian airbag: seven sensors in the front bumper feel contact with a person's legs; between 20 and
// 50 km/h the rear of the bonnet is released and lifted by the deploying airbag, which covers about a third of the
// windscreen and the base of the A-pillars. From activation to fully inflated takes under 100 ms. Car front toward +x.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);
const BUMPER_X = 4.85;
const SCREEN: V3 = [2.1, 3.1, 0];
const WHOLE: V3 = [16, 7.2, 17.6];

/** Bonnet, sensors and airbag on top of the car. `lift` 0..1 raises the bonnet's rear edge, `bag` 0..1 inflates the
 * airbag, `sense` 0..1 lights the sensors. Parts: bonnet, airbag, sensors. */
const Rig = ({lift, bag, sense = 0, focus}: {lift: number; bag: number; sense?: number; focus?: string[]}) => {
	const root = useFocus(focus);
	const b = Math.max(0.001, bag);
	return (
		<group ref={root}>
			<group userData={{part: 'bonnet'}} position={[4.7, 2.85, 0]} rotation={[0, 0, -lift * 0.22]}>
				<mesh position={[-1.3, 0, 0]} castShadow>
					<boxGeometry args={[2.6, 0.1, 3.7]} />
					<meshPhysicalMaterial color="#c9ccd1" metalness={0.5} roughness={0.25} clearcoat={1} />
				</mesh>
			</group>
			<group userData={{part: 'airbag'}}>
				<mesh position={[SCREEN[0], SCREEN[1] + 0.2 * b, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[b, 1, b]} castShadow>
					<capsuleGeometry args={[0.45, 3.2, 8, 16]} />
					<meshStandardMaterial color="#e8e2d6" roughness={0.8} transparent opacity={bag > 0.01 ? 1 : 0} />
				</mesh>
				{[1.75, -1.75].map((z) => (
					<mesh key={z} position={[SCREEN[0] - 0.4 * b, SCREEN[1] + 0.7 * b, z]} rotation={[0, 0, 0.7]} scale={[b, b, b]} castShadow>
						<capsuleGeometry args={[0.32, 1.4, 8, 16]} />
						<meshStandardMaterial color="#e8e2d6" roughness={0.8} transparent opacity={bag > 0.01 ? 1 : 0} />
					</mesh>
				))}
			</group>
			<group userData={{part: 'sensors'}}>
				{Array.from({length: 7}, (_, i) => (
					<mesh key={i} position={[BUMPER_X, 1.55, -1.5 + i * 0.5]}>
						<sphereGeometry args={[0.1, 12, 12]} />
						<meshStandardMaterial color="#5ee1ff" emissive="#5ee1ff" emissiveIntensity={0.3 + sense * 3} />
					</mesh>
				))}
			</group>
		</group>
	);
};

/** A pedestrian of capsules standing at the front; `fall` 0..1 tips them onto the bonnet. */
const Walker = ({fall}: {fall: number}) => (
	<group position={[5.6 - fall * 0.4, 0, 0.6]} rotation={[0, 0, fall * 1.0]}>
		{[0.25, -0.25].map((z) => (
			<mesh key={z} position={[0, 1.1, z]} castShadow>
				<capsuleGeometry args={[0.17, 1.6, 6, 12]} />
				<meshStandardMaterial {...mat.dark} />
			</mesh>
		))}
		<mesh position={[0, 2.9, 0]} castShadow>
			<capsuleGeometry args={[0.38, 1.1, 6, 12]} />
			<meshStandardMaterial color="#c9a227" roughness={0.6} />
		</mesh>
		<mesh position={[0, 4.0, 0]} castShadow>
			<sphereGeometry args={[0.32, 20, 20]} />
			<meshStandardMaterial color="#d9b48f" roughness={0.6} />
		</mesh>
	</group>
);

const V40 = ({x = 0, wheel = 0, children}: {x?: number; wheel?: number; children?: ReactNode}) => (
	<group position={[x, 0, 0]}>
		<Car color="#9aa3ad" wheel={wheel}>
			<></>
		</Car>
		{children}
	</group>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const bag = interpolate(p, [0.55, 0.7], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [8, 5.6, 6.5], look: [3.2, 2.8, 0]},
		{t: 0.45, pos: [7.4, 5.4, 6], look: [3.2, 2.8, 0]},
		{t: 0.48, pos: [6.5, 6.5, 6.5], look: SCREEN, cut: true},
		{t: 1, pos: [6, 6.2, 6], look: SCREEN},
	]);
	return (
		<>
			<Stage cam={cam}>
				<V40 wheel={sec * 2}>
					<Rig lift={bag} bag={bag} focus={p > 0.5 ? ['airbag'] : undefined} />
				</V40>
				{p > 0.48 && <Walker fall={bag * 0.6} />}
			</Stage>
			<Callout cam={cam} at={[3.4, 2.95, 0.8]} label="Volvo V40" from={0.04} to={0.45} side="left" />
			<Callout cam={cam} at={[SCREEN[0], SCREEN[1] + 0.7, 1]} label={lang === 'id' ? 'Untuk pejalan kaki' : 'For pedestrians'} from={0.62} to={0.98} />
		</>
	);
};

const Sensors = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const sense = interpolate(p, [0.55, 0.65], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [9, 2.8, 4], look: [BUMPER_X, 1.6, 0]},
		{t: 0.5, pos: [8.4, 2.7, 3.6], look: [BUMPER_X, 1.6, 0]},
		{t: 0.53, pos: [8.6, 3.2, -4], look: [5.2, 1.6, 0.3], cut: true},
		{t: 1, pos: [8.2, 3.1, -3.6], look: [5.2, 1.6, 0.3]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<V40>
					<Rig lift={0} bag={0} sense={sense} focus={['sensors']} />
				</V40>
				<Walker fall={0} />
				{sense > 0 && <HudLine path={ringPath([BUMPER_X + 0.1, 1.55, 0.6], 0.5 + sense * 0.3, true)} closed r={0.03} />}
			</Stage>
			<Callout cam={cam} at={[BUMPER_X, 1.55, -1]} label={lang === 'id' ? '7 sensor di bemper' : '7 bumper sensors'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[BUMPER_X + 0.1, 1.55, 0.6]} label={lang === 'id' ? 'Kontak!' : 'Contact!'} from={0.6} to={0.98} />
		</>
	);
};

const Speed = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [3, 4.5, 13], look: [0, 2.4, 0]},
		{t: 0.5, pos: [2, 4.3, 12], look: [0, 2.4, 0]},
		{t: 0.53, pos: [-6, 4.6, 10], look: [0, 2.4, 0], cut: true},
		{t: 1, pos: [-5.4, 4.4, 9.2], look: [0, 2.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<V40 x={-3 + p * 2} wheel={sec * 6}>
					<Rig lift={0} bag={0} />
				</V40>
				<HudLine path={[[-6, 0.2, 2.4], [6, 0.2, 2.4]]} grow={interpolate(p, [0.05, 0.4], [0, 1], clamp)} arrow />
			</Stage>
			<Readout label={lang === 'id' ? 'AKTIF' : 'ACTIVE'} from={20} to={50} unit="km/h" at={[0.1, 0.8]} />
		</>
	);
};

const Bonnet = ({lang}: SceneProps) => {
	const {p} = useScene();
	const lift = interpolate(p, [0.2, 0.6], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [3.5, 4.4, 6], look: [2.4, 3, 0]},
		{t: 0.5, pos: [3.2, 4.3, 5.4], look: [2.4, 3, 0]},
		{t: 0.53, pos: [7, 6, 4], look: [3.4, 3, 0], cut: true},
		{t: 1, pos: [6.6, 5.8, 3.6], look: [3.4, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<V40>
					<Rig lift={lift} bag={lift * 0.35} focus={['bonnet']} />
				</V40>
			</Stage>
			<Callout cam={cam} at={[2.2, 3.1 + lift * 0.5, 1.6]} label={lang === 'id' ? 'Kap mesin terangkat' : 'Bonnet lifts'} from={0.25} to={0.98} />
		</>
	);
};

const Bag = ({lang}: SceneProps) => {
	const {p} = useScene();
	const r = ramp(p, 0.15, 0.7, 0.3);
	const bag = interpolate(r.q, [0.1, 0.6], [0.35, 1], clamp);
	const cam = pb([
		{t: 0, pos: [6, 6.6, 5], look: SCREEN},
		{t: 0.5, pos: [5.5, 6.4, 4.5], look: SCREEN},
		{t: 0.53, pos: [5.4, 5.4, -5.5], look: SCREEN, cut: true},
		{t: 1, pos: [5, 5.2, -5], look: SCREEN},
	]);
	return (
		<>
			<Stage cam={cam}>
				<V40>
					<Rig lift={1} bag={bag} focus={['airbag']} />
				</V40>
				<Walker fall={interpolate(r.q, [0.3, 0.9], [0, 0.9], clamp)} />
			</Stage>
			<Callout cam={cam} at={[SCREEN[0], SCREEN[1] + 0.5, 0]} label={lang === 'id' ? 'Bawah kaca depan' : 'Windscreen base'} from={0.1} to={0.5} />
			<Callout cam={cam} at={[SCREEN[0] - 0.4, SCREEN[1] + 0.8, -1.75]} label={lang === 'id' ? 'Pilar A' : 'A-pillar'} from={0.56} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Fast = ({lang}: SceneProps) => {
	const {p} = useScene();
	const bag = interpolate(p, [0.05, 0.45], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [7.5, 6, 7], look: [2.6, 2.8, 0]},
		{t: 0.5, pos: [7, 5.8, 6.4], look: [2.6, 2.8, 0]},
		{t: 0.53, pos: WHOLE, look: [1, 2.6, 0], cut: true},
		{t: 1, pos: [17.6, 7.8, 19.2], look: [1, 2.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<V40>
					<Rig lift={bag} bag={bag} sense={1 - bag} />
				</V40>
				<Walker fall={bag * 0.9} />
			</Stage>
			{p < 0.53 && <Readout label={lang === 'id' ? 'SAMPAI MENGEMBANG' : 'TO FULL INFLATION'} from={0} to={100} unit="ms" at={[0.05, 0.45]} />}
			<Callout cam={cam} at={[SCREEN[0], SCREEN[1] + 0.6, 1]} label={lang === 'id' ? 'Kurang dari 0,1 detik' : 'Under 0.1 s'} from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => (
	<>
		<Stage cam={pb([{t: 0, pos: [-16, 7.2, 17.6], look: [0, 2.6, 0]}, {t: 1, pos: [-18.4, 7.8, 20], look: [0, 2.6, 0]}])}>
			<V40>
				<Rig lift={1} bag={1} />
			</V40>
		</Stage>
		<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'SAFETY LAB', 'No. 042'], id: ['BONGKAR PASANG', 'LAB KESELAMATAN', 'No. 042']}} />
	</>
);

export default [Hook, Sensors, Speed, Bonnet, Bag, Fast, Finale];
