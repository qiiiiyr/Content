import {interpolate} from 'remotion';
import {type CamKey, Stage, orbit, pullBack, useScene} from '../../../src/stage';
import {Readout} from '../../../src/stage';
import {ANCHOR, LOOK, Rig} from '../../../src/rigs';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Ford’s Model T had no gear lever, just three pedals 😳 (Model T). Schematic rig, no vehicle body: see room.json. Scene 4 is the slow-motion moment.
const pb = (keys: CamKey[]) => pullBack(keys, 3.0);

const S1 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.planet;
	const cam = pb([
		...orbit(look, 5.6, 5.2, 0.50, 0.80, 0, 0.48),
		...orbit(look, 3.6, 3.8, -0.40, -0.15, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="planet" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.planet[0]} label={lang === 'id' ? "Ford Model T · 3 pedal" : "Ford Model T · 3 pedals"} from={0.06} to={0.94} />
		</>
	);
};

const S2 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.planet;
	const cam = pb([
		...orbit(look, 5.6, 5.2, -0.60, -0.90, 0, 0.48),
		...orbit(look, 3.6, 3.8, 0.48, 0.73, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="planet" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.planet[0]} label={lang === 'id' ? "Gigi planetari" : "Planetary gears"} from={0.06} to={0.94} />
		</>
	);
};

const S3 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.planet;
	const cam = pb([
		...orbit(look, 5.6, 5.2, 0.90, 1.20, 0, 0.48),
		...orbit(look, 3.6, 3.8, -0.72, -0.47, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="planet" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.planet[1]} label={lang === 'id' ? "Pedal menjepit pita" : "Pedal clamps a band"} from={0.06} to={0.94} />
		</>
	);
};

const S4 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.25, 0.75, 0.3);
	const act = r.q;
	const look = LOOK.planet;
	const cam = pb([
		...orbit(look, 5.6, 5.2, -0.30, -0.60, 0, 0.48),
		...orbit(look, 3.6, 3.8, 0.24, 0.49, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="planet" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.planet[2]} label={lang === 'id' ? "Gigi rendah" : "Low gear"} from={0.06} to={0.94} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const S5 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.planet;
	const cam = pb([
		...orbit(look, 5.6, 5.2, 0.70, 1.00, 0, 0.48),
		...orbit(look, 3.6, 3.8, -0.56, -0.31, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="planet" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.planet[0]} label={lang === 'id' ? "Gigi tinggi" : "High gear"} from={0.06} to={0.94} />
		</>
	);
};

const S6 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.planet;
	const cam = pb([
		...orbit(look, 5.6, 5.2, -0.80, -1.10, 0, 0.48),
		...orbit(look, 3.6, 3.8, 0.64, 0.89, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="planet" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.planet[1]} label={lang === 'id' ? "Rem adalah pedal" : "Brake is a pedal"} from={0.06} to={0.94} />
		</>
	);
};

const S7 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.planet;
	const cam = pb([
		...orbit(look, 5.6, 5.2, 0.40, 0.70, 0, 0.48),
		...orbit(look, 3.6, 3.8, -0.32, -0.07, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="planet" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.planet[0]} label={lang === 'id' ? "Ford Model T" : "Ford Model T"} from={0.06} to={0.94} />
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'HISTORY LAB', 'No. 056'], id: ['BONGKAR PASANG', 'LAB SEJARAH', 'No. 056']}} />
		</>
	);
};

export default [S1, S2, S3, S4, S5, S6, S7];
