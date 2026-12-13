import {interpolate} from 'remotion';
import {type CamKey, Stage, orbit, pullBack, useScene} from '../../../src/stage';
import {Readout} from '../../../src/stage';
import {ANCHOR, LOOK, Rig} from '../../../src/rigs';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Harley’s V-twin fires unevenly, and that’s the sound 🤯 (Harley). Schematic rig, no vehicle body: see room.json. Scene 4 is the slow-motion moment.
const pb = (keys: CamKey[]) => pullBack(keys, 3.0);

const S1 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.vtwin;
	const cam = pb([
		...orbit(look, 8.0, 5.8, 0.50, 0.80, 0, 0.48),
		...orbit(look, 5.2, 4.4, -0.40, -0.15, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="vtwin" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.vtwin[0]} label={lang === 'id' ? "Harley-Davidson V-twin" : "Harley-Davidson V-twin"} from={0.06} to={0.94} />
		</>
	);
};

const S2 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.vtwin;
	const cam = pb([
		...orbit(look, 8.0, 5.8, -0.60, -0.90, 0, 0.48),
		...orbit(look, 5.2, 4.4, 0.48, 0.73, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="vtwin" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.vtwin[2]} label={lang === 'id' ? "Satu pin engkol" : "One crankpin"} from={0.06} to={0.94} />
		</>
	);
};

const S3 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.vtwin;
	const cam = pb([
		...orbit(look, 8.0, 5.8, 0.90, 1.20, 0, 0.48),
		...orbit(look, 5.2, 4.4, -0.72, -0.47, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="vtwin" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.vtwin[0]} label={lang === 'id' ? "Depan menyala" : "Front fires"} from={0.06} to={0.94} />
		</>
	);
};

const S4 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.25, 0.75, 0.3);
	const act = r.q;
	const look = LOOK.vtwin;
	const cam = pb([
		...orbit(look, 8.0, 5.8, -0.30, -0.60, 0, 0.48),
		...orbit(look, 5.2, 4.4, 0.24, 0.49, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="vtwin" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.vtwin[1]} label={lang === 'id' ? "315° lalu 405°" : "315° then 405°"} from={0.06} to={0.94} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const S5 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.vtwin;
	const cam = pb([
		...orbit(look, 8.0, 5.8, 0.70, 1.00, 0, 0.48),
		...orbit(look, 5.2, 4.4, -0.56, -0.31, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="vtwin" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.vtwin[1]} label={lang === 'id' ? "Dentumannya" : "The thump"} from={0.06} to={0.94} />
		</>
	);
};

const S6 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.vtwin;
	const cam = pb([
		...orbit(look, 8.0, 5.8, -0.80, -1.10, 0, 0.48),
		...orbit(look, 5.2, 4.4, 0.64, 0.89, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="vtwin" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.vtwin[2]} label={lang === 'id' ? "Getaran" : "Vibration"} from={0.06} to={0.94} />
		</>
	);
};

const S7 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.vtwin;
	const cam = pb([
		...orbit(look, 8.0, 5.8, 0.40, 0.70, 0, 0.48),
		...orbit(look, 5.2, 4.4, -0.32, -0.07, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="vtwin" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.vtwin[0]} label={lang === 'id' ? "Harley-Davidson V-twin" : "Harley-Davidson V-twin"} from={0.06} to={0.94} />
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 061'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 061']}} />
		</>
	);
};

export default [S1, S2, S3, S4, S5, S6, S7];
