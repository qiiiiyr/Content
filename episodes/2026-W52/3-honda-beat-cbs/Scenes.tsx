import {interpolate} from 'remotion';
import {BrakeDisc, type CamKey, HudLine, Stage, mat, pullBack, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Honda BeAT CBS (Combi Brake System): the left lever pulls the rear drum brake by cable and, through a second wire,
// also works the front disc brake. A schematic set: rear drum on the left (-x), front disc on the right (+x), the left
// lever above in the middle. Worn rear shoes stop the system sharing the pull properly.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 4.6);
const DRUM: V3 = [-3.6, 2.2, 0];
const DISC: V3 = [3.6, 2.4, 0];
const LEVER: V3 = [0, 7, 0];
const SPLIT: V3 = [0, 5, 0.3];
const WHOLE: V3 = [7.8, 4.4, 12];

/** Lever, drum and disc; `pull` 0..1 = how far the left lever is pulled, `share` 0..1 how much reaches the front.
 * `worn` makes the rear shoes thin. Parts: lever, drum, disc. */
const Brakes = ({pull, share = 1, spin = 0, worn = false, focus}: {pull: number; share?: number; spin?: number; worn?: boolean; focus?: string[]}) => {
	const root = useFocus(focus);
	const shoe = worn ? 0.08 : 0.22;
	return (
		<group ref={root}>
			<group userData={{part: 'lever'}}>
				<mesh position={LEVER} rotation={[0, 0, Math.PI / 2]} castShadow>
					<cylinderGeometry args={[0.14, 0.14, 4, 16]} />
					<meshStandardMaterial {...mat.dark} />
				</mesh>
				<group position={[-0.6, LEVER[1] - 0.2, 0.4]} rotation={[0, -0.25 + pull * 0.45, 0]}>
					<mesh position={[-1, 0, 0]} castShadow>
						<boxGeometry args={[2, 0.16, 0.3]} />
						<meshStandardMaterial {...mat.steel} />
					</mesh>
				</group>
			</group>
			<group userData={{part: 'drum'}} position={DRUM}>
				<group rotation={[0, 0, spin]}>
					<mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
						<cylinderGeometry args={[1.6, 1.6, 0.8, 48, 1, true]} />
						<meshStandardMaterial {...mat.dark} side={2} />
					</mesh>
				</group>
				{[1, -1].map((s) => (
					<mesh key={s} position={[0, s * (1.42 - shoe / 2 - (1 - pull) * 0.12), 0]} castShadow>
						<boxGeometry args={[1.6, shoe, 0.6]} />
						<meshStandardMaterial color="#3a2a22" roughness={0.9} emissive="#ff4a10" emissiveIntensity={pull * 0.4} />
					</mesh>
				))}
			</group>
			<group userData={{part: 'disc'}}>
				<group position={DISC} scale={0.75}>
					<BrakeDisc squeeze={pull * share} heat={pull * share * 0.3} angle={spin} position={[0, 0, 0]} />
				</group>
			</group>
		</group>
	);
};

const rearCable: V3[] = [[-1.6, 6.8, 0.3], SPLIT, [-2.2, 4.2, 0.3], [-3.6, 3.9, 0.3]];
const frontCable: V3[] = [SPLIT, [2, 5.2, 0.3], [3.6, 4.7, 0.3]];

/** No model of the BeAT yet (CLAUDE.md), so the wide shots show the whole brake system, scaled to fit. */
const Glass = () => (
	<group scale={0.85}>
		<Brakes pull={0.6} />
		<HudLine path={rearCable} r={0.04} />
		<HudLine path={frontCable} r={0.04} />
	</group>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const pull = interpolate(p, [0.55, 0.75], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3.4, 0]},
		{t: 0.45, pos: [7, 4.2, 11], look: [0, 3.4, 0]},
		{t: 0.48, pos: [2, 6.5, 9], look: [0, 4.4, 0], cut: true},
		{t: 1, pos: [1.6, 6.2, 8.2], look: [0, 4.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.48 ? <Glass /> : (
					<>
						<Brakes pull={pull} spin={-sec * 4 * (1 - pull)} focus={['disc']} />
						<HudLine path={rearCable} grow={pull} r={0.04} />
						<HudLine path={frontCable} grow={pull} r={0.04} arrow />
					</>
				)}
			</Stage>
			<Callout cam={cam} at={[0, 3.2, 0]} label="Honda BeAT · CBS" from={0.04} to={0.45} />
			<Callout cam={cam} at={[DISC[0], DISC[1] + 1.5, 0]} label={lang === 'id' ? 'Rem depan ikut' : 'Front brake too'} from={0.62} to={0.98} />
		</>
	);
};

const Cbs = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [0, 6, 10], look: [0, 4, 0]},
		{t: 0.5, pos: [-0.6, 5.8, 9.2], look: [0, 4, 0]},
		{t: 0.53, pos: [2.6, 8, 5], look: LEVER, cut: true},
		{t: 1, pos: [2.3, 7.8, 4.5], look: LEVER},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Brakes pull={0} spin={-sec * 4} focus={p < 0.5 ? undefined : ['lever']} />
			</Stage>
			<Callout cam={cam} at={[0, 4, 0]} label="Combi Brake System" from={0.08} to={0.5} />
			<Callout cam={cam} at={[-1.6, LEVER[1] - 0.2, 0.4]} label={lang === 'id' ? 'Tuas kiri' : 'Left lever'} from={0.56} to={0.98} />
		</>
	);
};

const Rear = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const pull = interpolate(p, [0.15, 0.45], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [-1, 7.5, 7], look: [-1.4, 5, 0]},
		{t: 0.5, pos: [-1.4, 7.2, 6.4], look: [-1.4, 5, 0]},
		{t: 0.53, pos: [-1.4, 3.4, 5.4], look: DRUM, cut: true},
		{t: 1, pos: [-1.8, 3.2, 4.8], look: DRUM},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Brakes pull={pull} share={0} spin={-sec * 4 * (1 - pull * 0.8)} focus={['drum']} />
				<HudLine path={rearCable} grow={pull} r={0.04} arrow />
			</Stage>
			<Callout cam={cam} at={[-2.2, 4.2, 0.3]} label={lang === 'id' ? 'Kabel rem' : 'Brake cable'} from={0.1} to={0.5} />
			<Callout cam={cam} at={[DRUM[0], DRUM[1] + 1.4, 0]} label={lang === 'id' ? 'Tromol belakang' : 'Rear drum'} from={0.56} to={0.98} />
		</>
	);
};

const Split = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.25, 0.75, 0.3);
	const pull = interpolate(r.q, [0.1, 0.6], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [1.5, 6.4, 5], look: SPLIT},
		{t: 0.45, pos: [1.2, 6.2, 4.5], look: SPLIT},
		{t: 0.48, pos: [5.4, 4.6, 5.6], look: DISC, cut: true},
		{t: 1, pos: [5, 4.4, 5], look: DISC},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Brakes pull={pull} spin={-sec * 4 * (1 - pull * 0.8)} focus={['disc']} />
				<HudLine path={rearCable} grow={pull} r={0.04} />
				<HudLine path={frontCable} grow={pull} r={0.04} arrow />
			</Stage>
			<Callout cam={cam} at={SPLIT} label={lang === 'id' ? 'Kawat kedua' : 'Second wire'} from={0.08} to={0.45} />
			<Callout cam={cam} at={[DISC[0], DISC[1] + 1.4, 0.4]} label={lang === 'id' ? 'Cakram depan menjepit' : 'Front disc clamps'} from={0.52} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Both = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const stop = interpolate(p, [0, 0.8], [1, 0], clamp);
	const cam = pb([
		{t: 0, pos: [0, 5, 10.5], look: [0, 3.6, 0]},
		{t: 0.5, pos: [0.6, 5, 9.6], look: [0, 3.6, 0]},
		{t: 0.53, pos: WHOLE, look: [0, 3.4, 0], cut: true},
		{t: 1, pos: [8.4, 4.6, 12.8], look: [0, 3.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? (
					<>
						<Brakes pull={1} spin={-sec * 3 * stop} focus={['drum', 'disc']} />
						<HudLine path={rearCable} r={0.04} />
						<HudLine path={frontCable} r={0.04} />
					</>
				) : (
					<Glass />
				)}
			</Stage>
			<Callout cam={cam} at={[0, 4.4, 0]} label={lang === 'id' ? 'Dua roda bekerja' : 'Both wheels work'} from={0.1} to={0.5} />
			<Callout cam={cam} at={[0, 3.2, 0]} label={lang === 'id' ? 'Berhenti lebih pendek' : 'Shorter stop'} from={0.58} to={0.98} />
		</>
	);
};

const Worn = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-1.6, 3.2, 4.6], look: DRUM},
		{t: 0.5, pos: [-2, 3, 4.2], look: DRUM},
		{t: 0.53, pos: [0.5, 5.6, 9.5], look: [0, 4, 0], cut: true},
		{t: 1, pos: [0.2, 5.4, 8.8], look: [0, 4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Brakes pull={1} share={0.35} worn spin={-sec * 2} focus={['drum']} />
				<HudLine path={rearCable} r={0.04} />
				<HudLine path={frontCable} grow={0.4} r={0.04} />
			</Stage>
			<Callout cam={cam} at={[DRUM[0], DRUM[1] + 1.35, 0]} label={lang === 'id' ? 'Kampas aus' : 'Worn shoes'} from={0.08} to={0.5} />
			<Callout cam={cam} at={SPLIT} label={lang === 'id' ? 'Tekanan tak terbagi' : 'Force not shared'} from={0.56} to={0.98} />
		</>
	);
};

const Finale = () => (
	<>
		<Stage cam={pb([{t: 0, pos: [-7.8, 4.4, 12], look: [0, 3.4, 0]}, {t: 1, pos: [-9, 4.8, 13.5], look: [0, 3.4, 0]}])}>
			<Glass />
		</Stage>
		<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'SAFETY LAB', 'No. 039'], id: ['BONGKAR PASANG', 'LAB KESELAMATAN', 'No. 039']}} />
	</>
);

export default [Hook, Cbs, Rear, Split, Both, Worn, Finale];
