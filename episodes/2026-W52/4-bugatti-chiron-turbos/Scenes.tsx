import {interpolate} from 'remotion';
import {Car, type CamKey, EngineBank, HudLine, Readout, Stage, Turbo, pullBack, useScene} from '../../../src/stage';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Bugatti Chiron: 8.0-litre W16 with four turbochargers, sequential: it pulls away on two (all the exhaust goes to
// them, so they spin up fast and there's no lag), the other two are switched in at about 3,800 rpm. Four turbos on a
// 2 x 2 rack: the first pair at the front (z +), the second pair behind (z -).
type V3 = [number, number, number];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const pb = (keys: CamKey[]) => pullBack(keys, 3.0);
const TY = 3.2;
const FIRST: V3[] = [[-2.5, TY, 1.6], [2.5, TY, 1.6]];
const SECOND: V3[] = [[-2.5, TY, -1.6], [2.5, TY, -1.6]];
const WHOLE: V3 = [14.4, 6.2, 19.2];
const ENGINE_AT: V3 = [2.5, 4.6, 1.6];

/** The four turbos: `a` / `b` = spin speed 0..1 of the first and second pair, t = seconds. */
const Rack = ({a, b, t}: {a: number; b: number; t: number}) => (
	<>
		{FIRST.map((pos, i) => <Turbo key={i} spin={t * 40 * a} heat={0.2 + a * 0.6} position={pos} />)}
		{SECOND.map((pos, i) => <Turbo key={i} spin={t * 40 * b} heat={0.1 + b * 0.6} position={pos} />)}
	</>
);

/** No model of the Chiron yet (CLAUDE.md: never put its name on a generic vehicle), so the wide shots show its four turbochargers. */
const Chiron = ({sec}: {sec: number}) => <Rack a={1} b={(sec * 0.4) % 2 > 1 ? 1 : 0.2} t={sec} />;

const Hook = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: WHOLE, look: [0, 3, 0]},
		{t: 0.45, pos: [13.1, 5.6, 17.6], look: [0, 3, 0]},
		{t: 0.48, pos: [6, 7, 9], look: [0, TY, 0], cut: true},
		{t: 1, pos: [5.4, 6.6, 8.2], look: [0, TY, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.48 ? <Chiron sec={sec} /> : <Rack a={1} b={0} t={sec} />}</Stage>
			<Callout cam={cam} at={ENGINE_AT} label="Bugatti Chiron" from={0.04} to={0.45} />
			<Callout cam={cam} at={[2.5, TY + 1.4, -1.6]} label={lang === 'id' ? '2 turbo istirahat' : '2 turbos off'} from={0.55} to={0.98} />
		</>
	);
};

const W16 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [6, 6, 8], look: [0, 2.6, 0]},
		{t: 0.5, pos: [5.4, 5.6, 7.2], look: [0, 2.6, 0]},
		{t: 0.53, pos: [-6, 6, 7], look: [0, TY, 0], cut: true},
		{t: 1, pos: [-5.4, 5.6, 6.4], look: [0, TY, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				{p < 0.53 ? <EngineBank n={4} vee={60} crank={sec * 600} sec={sec} scale={0.6} /> : (
					<>
						<Rack a={1} b={1} t={sec} />
						<HudLine path={[[-4.6, TY - 1.5, 3], [-4.6, TY, 1.6], [-3.6, TY, 1.6]]} grow={interpolate(p, [0.55, 0.8], [0, 1], clamp)} arrow />
					</>
				)}
			</Stage>
			<Callout cam={cam} at={[0, 4.6, 0]} label={lang === 'id' ? 'W16 8 liter' : '8-litre W16'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[-4.6, TY - 0.8, 2.6]} label={lang === 'id' ? 'Gas buang' : 'Exhaust in'} from={0.6} to={0.98} />
		</>
	);
};

const Lag = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const spool = interpolate(p, [0.2, 1], [0, 0.25], clamp);
	const cam = pb([
		{t: 0, pos: [5, 6.4, 8], look: [0, TY, 0]},
		{t: 0.5, pos: [4.4, 6, 7.2], look: [0, TY, 0]},
		{t: 0.53, pos: [-4.6, TY + 1, 4.4], look: [-2.5, TY, 1.6], cut: true},
		{t: 1, pos: [-4.2, TY + 0.9, 4], look: [-2.5, TY, 1.6]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rack a={spool} b={spool} t={sec} />
			</Stage>
			<Readout label="BOOST" from={0} to={0.2} decimals={1} unit="bar" at={[0.1, 1]} />
			<Callout cam={cam} at={[-2.5, TY + 1.4, 1.6]} label="Turbo lag" from={0.56} to={0.98} />
		</>
	);
};

const TwoFirst = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const spool = interpolate(p, [0.1, 0.6], [0.1, 1], clamp);
	const cam = pb([
		{t: 0, pos: [0, 7.5, 9], look: [0, TY, 0]},
		{t: 0.5, pos: [0.6, 7, 8.2], look: [0, TY, 0]},
		{t: 0.53, pos: [4.6, TY + 1, 4.8], look: [2.5, TY, 1.6], cut: true},
		{t: 1, pos: [4.2, TY + 0.9, 4.4], look: [2.5, TY, 1.6]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rack a={spool} b={0} t={sec} />
				{FIRST.map((f, i) => <HudLine key={i} path={[[f[0] - 2.1, TY - 1.6, 3], [f[0] - 2.1, TY, 1.6], [f[0] - 1.2, TY, 1.6]]} grow={interpolate(p, [0.05, 0.35], [0, 1], clamp)} arrow />)}
			</Stage>
			<Callout cam={cam} at={[-2.5, TY + 1.4, 1.6]} label={lang === 'id' ? 'Cuma 2 turbo' : 'Just two turbos'} from={0.08} to={0.5} />
			<Callout cam={cam} at={[2.5, TY + 1.4, 1.6]} label={lang === 'id' ? 'Cepat berputar' : 'Fast spool'} from={0.56} to={0.98} />
		</>
	);
};

const Join = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.3, 0.75, 0.3);
	const b = interpolate(r.q, [0.35, 0.8], [0, 1], clamp);
	const cam = pb([
		{t: 0, pos: [6, 6, 2], look: [2.5, TY, -1.6]},
		{t: 0.5, pos: [5.6, 5.8, 1.6], look: [2.5, TY, -1.6]},
		{t: 0.53, pos: [0, 8, 8], look: [0, TY, 0], cut: true},
		{t: 1, pos: [0.4, 7.6, 7.4], look: [0, TY, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rack a={1} b={b} t={sec} />
				{SECOND.map((f, i) => <HudLine key={i} path={[[f[0] - 2.1, TY - 1.6, -3.2], [f[0] - 2.1, TY, -1.6], [f[0] - 1.2, TY, -1.6]]} grow={b} arrow />)}
			</Stage>
			<Readout label="ENGINE" from={2000} to={3800} unit="rpm" at={[0.05, 0.45]} />
			<Callout cam={cam} at={[2.5, TY + 1.4, -1.6]} label={lang === 'id' ? 'Turbo 3 & 4 ikut' : 'Turbos 3 & 4 join'} from={0.5} to={0.98} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const Linear = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const cam = pb([
		{t: 0, pos: [-6, 6.6, 8], look: [0, TY, 0]},
		{t: 0.5, pos: [-5.4, 6.2, 7.2], look: [0, TY, 0]},
		{t: 0.53, pos: WHOLE, look: [0, 3, 0], cut: true},
		{t: 1, pos: [15.7, 6.8, 20.8], look: [0, 3, 0]},
	]);
	return (
		<>
			<Stage cam={cam}>{p < 0.53 ? <Rack a={1} b={1} t={sec} /> : <Chiron sec={sec * 1.5} />}</Stage>
			<Callout cam={cam} at={[0, TY + 1.5, 0]} label={lang === 'id' ? 'Empat turbo' : 'All four'} from={0.08} to={0.5} />
			<Callout cam={cam} at={ENGINE_AT} label={lang === 'id' ? 'Dorongan rata' : 'Linear push'} from={0.58} to={0.98} />
		</>
	);
};

const Finale = () => {
	const {sec} = useScene();
	return (
		<>
			<Stage cam={pb([{t: 0, pos: [-14.4, 6.2, 19.2], look: [0, 3, 0]}, {t: 1, pos: [-16.8, 7, 22.4], look: [0, 3, 0]}])}>
				<Chiron sec={sec} />
			</Stage>
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 040'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 040']}} />
		</>
	);
};

export default [Hook, W16, Lag, TwoFirst, Join, Linear, Finale];
