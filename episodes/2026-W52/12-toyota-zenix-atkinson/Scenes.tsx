import {interpolate} from 'remotion';
import {Car, type CamKey, Engine, HudLine, Readout, Stage, Stream, cycleState, mat, pistonY, pullBack, useFocus, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Toyota Kijang Innova Zenix Hybrid (M20A-FXS, 2.0 L): Atkinson cycle. The intake valve closes late, while the piston
// is already rising, so some mix is pushed back out: the squeeze is shorter than the power stroke, which still uses the
// whole cylinder. Toyota quotes 41% thermal efficiency; the weaker low-rev pull is filled by the electric motor
// (186 PS combined).
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 2.3);
const WHOLE: V3 = [14.4, 6.2, 19.2];
const ENGINE_AT: V3 = [0, 5.4, 0];
const MOTOR: V3 = [3.6, 3.2, 0];

/** Atkinson state: like the normal cycle, but the intake stays open until 250 degrees. */
const atkinson = (deg: number, sec: number) => {
	const d = ((deg % 720) + 720) % 720;
	const s = cycleState(deg, sec);
	if (d >= 180 && d < 250) return {...s, intake: 0.7 * (1 - (d - 180) / 70), flow: {kind: 'in' as const, t: -sec}};
	return s;
};

/** The hybrid's electric motor: a drum with glowing copper windings. Part: motor. */
const Motor = ({power, spin, focus}: {power: number; spin: number; focus?: string[]}) => {
	const root = useFocus(focus);
	return (
		<group ref={root} position={MOTOR}>
			<group userData={{part: 'motor'}} rotation={[0, 0, spin]}>
				<mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
					<cylinderGeometry args={[1.2, 1.2, 1.4, 40]} />
					<meshStandardMaterial {...mat.dark} />
				</mesh>
				{Array.from({length: 10}, (_, i) => (
					<mesh key={i} position={[Math.cos((i / 10) * Math.PI * 2) * 1.22, Math.sin((i / 10) * Math.PI * 2) * 1.22, 0]} rotation={[0, 0, (i / 10) * Math.PI * 2]}>
						<boxGeometry args={[0.12, 0.4, 1.3]} />
						<meshStandardMaterial color="#b87333" metalness={0.9} roughness={0.35} emissive="#ff9a3c" emissiveIntensity={power * 1.5} />
					</mesh>
				))}
			</group>
		</group>
	);
};

/** No model of the Innova Zenix yet (CLAUDE.md: never put its name on a generic vehicle), so the wide shots show its engine and electric motor. */
const Zenix = ({sec}: {sec: number}) => (
	<>
		<Engine s={atkinson(sec * 900, sec)} />
		<Motor power={0.6} spin={sec * 4} />
	</>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3, 0]},
		{t: 0.45, pos: [13.1, 5.6, 17.6], look: [0, 3, 0]},
		{t: 0.48, pos: [-3, 6, 6], look: [-0.45, 4.8, 0], cut: true},
		{t: 1, pos: [-2.7, 5.8, 5.4], look: [-0.45, 4.8, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.48 ? <Zenix sec={sec} /> : <Engine s={atkinson(200 + (p - 0.48) * 80, sec)} focus={['intake']} explode={interpolate(p, [0.48, 0.6], [0.4, 0], clamp)} />}</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Innova Zenix" from={0.04} to={0.45} side="right" />
			<Callout cam={cam} at={[-0.45, 5, 0]} label={lang === 'id' ? 'Sengaja dibuang' : 'Wasted on purpose'} from={0.55} to={0.98} />
		</>
	);
};

const Late = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const deg = interpolate(p, [0, 1], [120, 250]);
	const cam = pb([
		{t: 0, pos: [3, 5.8, 6], look: [0, 4, 0]},
		{t: 0.5, pos: [2.7, 5.6, 5.4], look: [0, 4, 0]},
		{t: 0.53, pos: [-2.8, 5.2, 4.2], look: [-0.45, 4.8, 0], cut: true},
		{t: 1, pos: [-2.5, 5.1, 3.8], look: [-0.45, 4.8, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Engine s={atkinson(deg, sec)} focus={p < 0.5 ? ['piston'] : ['intake']} />
			</Stage>
			<Callout cam={cam} at={[0, 1.2 + pistonY(deg) + 0.3, 0.9]} label={lang === 'id' ? 'Siklus Atkinson' : 'Atkinson cycle'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[-0.45, 5, 0]} label={lang === 'id' ? 'Klep isap telat menutup' : 'Intake closes late'} from={0.56} to={0.98} />
		</>
	);
};

const Back = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const deg = interpolate(p, [0, 1], [180, 250]);
	const cam = pb([
		{t: 0, pos: [-1, 6.6, 6], look: [-0.8, 5.2, 0]},
		{t: 0.5, pos: [-1, 6.4, 5.4], look: [-0.8, 5.2, 0]},
		{t: 0.53, pos: [3, 4.6, 5], look: [0, 3.8, 0], cut: true},
		{t: 1, pos: [2.7, 4.5, 4.5], look: [0, 3.8, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Engine s={atkinson(deg, sec)} focus={['intake']} />
				<HudLine path={[[-0.3, 4.4, 0.3], [-0.5, 5.3, 0.3], [-1.8, 6.6, 0.3]]} grow={interpolate(p, [0.05, 0.4], [0, 1], clamp)} arrow />
			</Stage>
			<Callout cam={cam} at={[-1.6, 6.4, 0.3]} label={lang === 'id' ? 'Sebagian keluar lagi' : 'Some pushed back out'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[0, 4.6, 0.9]} label={lang === 'id' ? 'Kompresi lebih pendek' : 'Shorter squeeze'} from={0.56} to={0.98} />
		</>
	);
};

const Power = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.15, 0.75, 0.3);
	const deg = 355 + r.q * 185;
	const cam = pb([
		{t: 0, pos: [3.2, 5, 6], look: [0, 3.6, 0]},
		{t: 0.5, pos: [2.9, 4.9, 5.4], look: [0, 3.6, 0]},
		{t: 0.53, pos: [-3.4, 3.4, 5], look: [0, 2.8, 0], cut: true},
		{t: 1, pos: [-3, 3.3, 4.5], look: [0, 2.8, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Engine s={atkinson(deg, sec)} focus={['piston']} />
			</Stage>
			<Callout cam={cam} at={[0, 1.2 + pistonY(deg) + 0.3, 0.9]} label={lang === 'id' ? 'Langkah usaha penuh' : 'Full-length power stroke'} from={0.1} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Efficiency = ({lang}: SceneProps) => {
	const {sec} = useScene();
	const cam = pb([
		{t: 0, pos: [4, 6.4, 7], look: [0, 6.2, 0]},
		{t: 1, pos: [3.4, 6.3, 6.2], look: [0, 6.2, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Engine s={atkinson(sec * 400, sec)} />
			</Stage>
			<Readout label={lang === 'id' ? 'EFISIENSI TERMAL' : 'THERMAL EFFICIENCY'} from={0} to={41} unit="%" at={[0.05, 0.6]} />
		</>
	);
};

const Motorhelp = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [6, 5, 6], look: [1.8, 3.4, 0]},
		{t: 0.5, pos: [5.4, 4.8, 5.4], look: [1.8, 3.4, 0]},
		{t: 0.53, pos: WHOLE, look: [0, 3, 0], cut: true},
		{t: 1, pos: [15.7, 6.8, 20.8], look: [0, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? (
					<>
						<Engine s={atkinson(sec * 300, sec)} />
						<Motor power={1} spin={sec * 4} focus={['motor']} />
						<Stream path={[[MOTOR[0], MOTOR[1] + 1.6, 0], [MOTOR[0], 6, 0], [1.2, 6, 0]]} t={sec} n={10} color="#ffb347" />
					</>
				) : <Zenix sec={sec * 1.4} />}
			</Stage>
			<Callout cam={cam} at={[MOTOR[0], MOTOR[1] + 1.2, 0]} label={lang === 'id' ? 'Motor listrik bantu' : 'Electric motor helps'} from={0.08} to={0.5} />
			<Callout cam={cam} at={ENGINE_AT} label="186 PS" from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-14.4, 6.2, 19.2], look: [0, 3, 0]}, {t: 1, pos: [-16.8, 7, 22.4], look: [0, 3, 0]}])}>
				<Zenix sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 048'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 048']}} />
		</>
	);
};

export default [Hook, Late, Back, Power, Efficiency, Motorhelp, Finale];
