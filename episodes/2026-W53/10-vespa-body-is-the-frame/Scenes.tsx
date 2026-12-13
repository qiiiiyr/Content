import {interpolate} from 'remotion';
import {type CamKey, Stage, orbit, pullBack, useScene} from '../../../src/stage';
import {Readout} from '../../../src/stage';
import {ANCHOR, LOOK, Rig} from '../../../src/rigs';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Vespa’s steel body does the frame’s job 😳 (Vespa). Schematic rig, no vehicle body: see room.json. Scene 4 is the slow-motion moment.
const pb = (keys: CamKey[]) => pullBack(keys, 3.0);

const S1 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.shell;
	const cam = pb([
		...orbit(look, 8.0, 5.0, 0.50, 0.80, 0, 0.48),
		...orbit(look, 5.2, 3.6, -0.40, -0.15, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="shell" act={act} sec={sec} focus={["body"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.shell[0]} label={lang === 'id' ? "Vespa · 1946" : "Vespa · 1946"} from={0.06} to={0.94} />
		</>
	);
};

const S2 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.shell;
	const cam = pb([
		...orbit(look, 8.0, 5.0, -0.60, -0.90, 0, 0.48),
		...orbit(look, 5.2, 3.6, 0.48, 0.73, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="shell" act={act} sec={sec} focus={["body"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.shell[0]} label={lang === 'id' ? "Bodi sebagai rangka" : "Body as frame"} from={0.06} to={0.94} />
		</>
	);
};

const S3 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.shell;
	const cam = pb([
		...orbit(look, 8.0, 5.0, 0.90, 1.20, 0, 0.48),
		...orbit(look, 5.2, 3.6, -0.72, -0.47, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="shell" act={act} sec={sec} focus={["body"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.shell[0]} label={lang === 'id' ? "Tanpa rangka terpisah" : "No cradle"} from={0.06} to={0.94} />
		</>
	);
};

const S4 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.25, 0.75, 0.3);
	const act = r.q;
	const look = LOOK.shell;
	const cam = pb([
		...orbit(look, 8.0, 5.0, -0.30, -0.60, 0, 0.48),
		...orbit(look, 5.2, 3.6, 0.24, 0.49, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="shell" act={act} sec={sec} focus={["engine"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.shell[1]} label={lang === 'id' ? "Mesin di roda" : "Engine on the wheel"} from={0.06} to={0.94} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const S5 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.shell;
	const cam = pb([
		...orbit(look, 8.0, 5.0, 0.70, 1.00, 0, 0.48),
		...orbit(look, 5.2, 3.6, -0.56, -0.31, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="shell" act={act} sec={sec} focus={["body"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.shell[0]} label={lang === 'id' ? "Lantai datar" : "Flat floor"} from={0.06} to={0.94} />
		</>
	);
};

const S6 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.shell;
	const cam = pb([
		...orbit(look, 8.0, 5.0, -0.80, -1.10, 0, 0.48),
		...orbit(look, 5.2, 3.6, 0.64, 0.89, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="shell" act={act} sec={sec} focus={["body"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.shell[2]} label={lang === 'id' ? "Italia pasca-perang" : "Post-war Italy"} from={0.06} to={0.94} />
		</>
	);
};

const S7 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.shell;
	const cam = pb([
		...orbit(look, 8.0, 5.0, 0.40, 0.70, 0, 0.48),
		...orbit(look, 5.2, 3.6, -0.32, -0.07, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="shell" act={act} sec={sec} focus={["body"]} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.shell[0]} label={lang === 'id' ? "Vespa" : "Vespa"} from={0.06} to={0.94} />
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'HISTORY LAB', 'No. 060'], id: ['BONGKAR PASANG', 'LAB SEJARAH', 'No. 060']}} />
		</>
	);
};

export default [S1, S2, S3, S4, S5, S6, S7];
