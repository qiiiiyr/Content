import {interpolate} from 'remotion';
import {Car, type CamKey, EngineBank, HudLine, Readout, Stage, Turbo, pullBack, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Ferrari 296 GTB: the first Ferrari road car with a 120-degree V6 turbo; the wide V leaves room for the two
// turbochargers in the middle of the 'V' (a "hot V"), the first Ferrari road car with turbos there. Exhaust leaves
// each bank on the inside, straight into its turbo: short pipes, a compact engine with its weight low.
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 3.4);
const WHOLE: V3 = [14.4, 6.2, 19.2];
const ENGINE_AT: V3 = [0, 3.2, 1.3];
const V6 = {n: 6, vee: 120, scale: 0.55, spacing: 2.8} as const;
const TURBOS: V3[] = [[0, 2.6, 1.3], [0, 2.6, -1.3]];

/** The two turbos in the valley, shafts along z; `spin` 0..1 speed, t = seconds. */
const Pair = ({spin, t}: {spin: number; t: number}) => (
	<>
		{TURBOS.map((pos, i) => (
			<group key={i} position={pos} rotation={[0, Math.PI / 2, 0]} scale={0.42}>
				<Turbo spin={t * 40 * spin} heat={0.3 + spin * 0.6} position={[0, 0, 0]} />
			</group>
		))}
	</>
);

/** Exhaust paths: from the inside of each bank (x -/+) up into the turbos. */
const pipes = (g: number) => [
	<HudLine key="a" path={[[-1.4, 2.2, 1.3], [-0.8, 2.5, 1.3], [-0.3, 2.6, 1.3]]} grow={g} arrow r={0.05} />,
	<HudLine key="b" path={[[1.4, 2.2, -1.3], [0.8, 2.5, -1.3], [0.3, 2.6, -1.3]]} grow={g} arrow r={0.05} />,
];

/** No model of the 296 GTB yet (CLAUDE.md: never put its name on a generic vehicle), so the wide shots show its V6 with the turbos in the V. */
const F296 = ({sec}: {sec: number}) => (
	<>
		<EngineBank {...V6} crank={sec * 900} sec={sec} />
		<Pair spin={1} t={sec} />
	</>
);

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3, 0]},
		{t: 0.45, pos: [13.1, 5.6, 17.6], look: [0, 3, 0]},
		{t: 0.48, pos: [0.5, 7.5, 6], look: [0, 2.2, 0], cut: true},
		{t: 1, pos: [0.4, 7.1, 5.4], look: [0, 2.2, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.48 ? <F296 sec={sec} /> : (
					<>
						<EngineBank {...V6} crank={sec * 400} sec={sec} />
						<Pair spin={1} t={sec} />
					</>
				)}
			</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Ferrari 296 GTB" from={0.04} to={0.45} />
			<Callout cam={cam} at={[0, 3.2, 1.3]} label={lang === 'id' ? 'Turbo di dalam V' : 'Turbos inside the V'} from={0.55} to={0.98} />
		</>
	);
};

const Wide = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const open = interpolate(p, [0.1, 0.5], [60, 120], clamp);
	const cam = pb([
		{t: 0, pos: [0.01, 3, 9], look: [0, 2.2, 0]},
		{t: 0.5, pos: [0.01, 3, 8.4], look: [0, 2.2, 0]},
		{t: 0.53, pos: [5, 5.5, 5], look: [0, 2, 0], cut: true},
		{t: 1, pos: [4.5, 5.2, 4.5], look: [0, 2, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<EngineBank {...V6} vee={open} crank={sec * 300} sec={sec} />
			</Stage>
			<Readout label="V" from={60} to={120} unit={lang === 'id' ? 'derajat' : 'degrees'} at={[0.1, 0.5]} />
			<Callout cam={cam} at={[0, 3.4, 0]} label="V6" from={0.56} to={0.98} />
		</>
	);
};

const Room = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const drop = interpolate(p, [0.1, 0.5], [3, 0], clamp);
	const cam = pb([
		{t: 0, pos: [4, 7, 5], look: [0, 2.6, 0]},
		{t: 0.5, pos: [3.6, 6.6, 4.5], look: [0, 2.6, 0]},
		{t: 0.53, pos: [-4.5, 6.2, 4], look: [0, 2.6, 0], cut: true},
		{t: 1, pos: [-4, 5.9, 3.6], look: [0, 2.6, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<EngineBank {...V6} crank={sec * 300} sec={sec} />
				<group position={[0, drop, 0]}>
					<Pair spin={0.3} t={sec} />
				</group>
			</Stage>
			<Callout cam={cam} at={[0, 2.6 + drop + 0.6, 1.3]} label={lang === 'id' ? 'Ruang di tengah' : 'Room in the middle'} from={0.08} to={0.98} />
		</>
	);
};

const Inside = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-3.4, 4.4, 4.4], look: [-0.6, 2.4, 1.3]},
		{t: 0.5, pos: [-3, 4.2, 4], look: [-0.6, 2.4, 1.3]},
		{t: 0.53, pos: [3.4, 4.4, -4.4], look: [0.6, 2.4, -1.3], cut: true},
		{t: 1, pos: [3, 4.2, -4], look: [0.6, 2.4, -1.3]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<EngineBank {...V6} crank={sec * 400} sec={sec} focus={['exhaust']} />
				<Pair spin={0.6} t={sec} />
				{pipes(interpolate(p, [0.05, 0.4], [0, 1], clamp))}
			</Stage>
			<Callout cam={cam} at={[-1.2, 2.3, 1.3]} label={lang === 'id' ? 'Gas buang dari dalam' : 'Exhaust out the inside'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[0.8, 2.5, -1.3]} label={lang === 'id' ? 'Pipa sangat pendek' : 'Very short pipes'} from={0.56} to={0.98} />
		</>
	);
};

const Quick = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.2, 0.75, 0.3);
	const cam = pb([
		{t: 0, pos: [2.6, 4, 3.6], look: [0, 2.6, 1.3]},
		{t: 0.5, pos: [2.3, 3.9, 3.2], look: [0, 2.6, 1.3]},
		{t: 0.53, pos: [0.5, 6.5, 5], look: [0, 2.4, 0], cut: true},
		{t: 1, pos: [0.4, 6.2, 4.5], look: [0, 2.4, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<EngineBank {...V6} crank={r.q * 900} sec={sec} />
				<Pair spin={interpolate(r.q, [0.1, 0.6], [0.1, 1], clamp)} t={sec} />
				{pipes(1)}
			</Stage>
			<Readout label="BOOST" from={0} to={1} decimals={1} unit="bar" at={[0.25, 0.7]} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Compact = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [6, 3.4, 6], look: [0, 2, 0]},
		{t: 0.5, pos: [5.4, 3.3, 5.4], look: [0, 2, 0]},
		{t: 0.53, pos: WHOLE, look: [0, 3, 0], cut: true},
		{t: 1, pos: [15.7, 6.8, 20.8], look: [0, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? (
					<>
						<EngineBank {...V6} crank={sec * 600} sec={sec} />
						<Pair spin={1} t={sec} />
					</>
				) : <F296 sec={sec * 1.4} />}
			</Stage>
			<Callout cam={cam} at={[0, 2.6, 0]} label={lang === 'id' ? 'Ringkas dan rendah' : 'Compact and low'} from={0.08} to={0.5} />
			<Callout cam={cam} at={ENGINE_AT} label="120° V6" from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-14.4, 6.2, 19.2], look: [0, 3, 0]}, {t: 1, pos: [-16.8, 7, 22.4], look: [0, 3, 0]}])}>
				<F296 sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 047'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 047']}} />
		</>
	);
};

export default [Hook, Wide, Room, Inside, Quick, Compact, Finale];
