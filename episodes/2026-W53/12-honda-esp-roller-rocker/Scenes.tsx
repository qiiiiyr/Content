import {interpolate} from 'remotion';
import {type CamKey, Stage, orbit, pullBack, useScene} from '../../../src/stage';
import {Readout} from '../../../src/stage';
import {ANCHOR, LOOK, Rig} from '../../../src/rigs';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Honda’s eSP scooter engines use tiny rollers on the valves 🤯 (eSP). Schematic rig, no vehicle body: see room.json. Scene 4 is the slow-motion moment.
const pb = (keys: CamKey[]) => pullBack(keys, 3.0);

const S1 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.engine;
	const cam = pb([
		...orbit(look, 8.0, 6.4, 0.50, 0.80, 0, 0.48),
		...orbit(look, 5.2, 5.0, -0.40, -0.15, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="engine" act={act} sec={sec} focus={["intake"]} explode={interpolate(p, [0, 0.4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.engine[0]} label={lang === 'id' ? "Honda eSP · rocker roller" : "Honda eSP · roller rocker"} from={0.06} to={0.94} />
		</>
	);
};

const S2 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.engine;
	const cam = pb([
		...orbit(look, 8.0, 6.4, -0.60, -0.90, 0, 0.48),
		...orbit(look, 5.2, 5.0, 0.48, 0.73, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="engine" act={act} sec={sec} focus={["intake"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.engine[1]} label={lang === 'id' ? "Rocker arm" : "Rocker arm"} from={0.06} to={0.94} />
		</>
	);
};

const S3 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.engine;
	const cam = pb([
		...orbit(look, 8.0, 6.4, 0.90, 1.20, 0, 0.48),
		...orbit(look, 5.2, 5.0, -0.72, -0.47, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="engine" act={act} sec={sec} focus={["intake"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.engine[1]} label={lang === 'id' ? "Gesekan geser" : "Sliding friction"} from={0.06} to={0.94} />
		</>
	);
};

const S4 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.25, 0.75, 0.3);
	const act = r.q;
	const look = LOOK.engine;
	const cam = pb([
		...orbit(look, 8.0, 6.4, -0.30, -0.60, 0, 0.48),
		...orbit(look, 5.2, 5.0, 0.24, 0.49, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="engine" act={act} sec={sec} focus={["intake"]} mode={1} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.engine[1]} label={lang === 'id' ? "Roller ganti geseran" : "Roller replaces slide"} from={0.06} to={0.94} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const S5 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.engine;
	const cam = pb([
		...orbit(look, 8.0, 6.4, 0.70, 1.00, 0, 0.48),
		...orbit(look, 5.2, 5.0, -0.56, -0.31, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="engine" act={act} sec={sec} focus={["crank"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.engine[0]} label={lang === 'id' ? "Tenaga terbuang berkurang" : "Less wasted power"} from={0.06} to={0.94} />
		</>
	);
};

const S6 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.engine;
	const cam = pb([
		...orbit(look, 8.0, 6.4, -0.80, -1.10, 0, 0.48),
		...orbit(look, 5.2, 5.0, 0.64, 0.89, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="engine" act={act} sec={sec} focus={["piston"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.engine[0]} label={lang === 'id' ? "Silinder offset" : "Offset cylinder"} from={0.06} to={0.94} />
		</>
	);
};

const S7 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.engine;
	const cam = pb([
		...orbit(look, 8.0, 6.4, 0.40, 0.70, 0, 0.48),
		...orbit(look, 5.2, 5.0, -0.32, -0.07, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="engine" act={act} sec={sec} focus={["intake"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.engine[0]} label={lang === 'id' ? "Honda eSP" : "Honda eSP"} from={0.06} to={0.94} />
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 062'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 062']}} />
		</>
	);
};

export default [S1, S2, S3, S4, S5, S6, S7];
