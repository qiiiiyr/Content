import {interpolate} from 'remotion';
import {type CamKey, Stage, orbit, pullBack, useScene} from '../../../src/stage';
import {Readout} from '../../../src/stage';
import {ANCHOR, LOOK, Rig} from '../../../src/rigs';
import {Callout, TimeTag, ramp} from '../../../src/Looks';
import {PaperTag} from '../../../src/Tag';
import type {SceneProps} from '../../../src/types';

// Kawasaki’s ZX-25R squeezes four cylinders into 250cc 🤯 (ZX-25R). Schematic rig, no vehicle body: see room.json. Scene 4 is the slow-motion moment.
const pb = (keys: CamKey[]) => pullBack(keys, 3.0);

const S1 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.bank4;
	const cam = pb([
		...orbit(look, 8.0, 5.2, 1.85, 2.15, 0, 0.48),
		...orbit(look, 5.2, 3.8, -0.13, 0.12, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="bank4" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.bank4[1]} label={lang === 'id' ? "Kawasaki ZX-25R" : "Kawasaki ZX-25R"} from={0.06} to={0.94} />
		</>
	);
};

const S2 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.bank4;
	const cam = pb([
		...orbit(look, 8.0, 5.2, 0.75, 0.45, 0, 0.48),
		...orbit(look, 5.2, 3.8, 0.75, 1.00, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="bank4" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.bank4[0]} label={lang === 'id' ? "Empat berderet" : "Four in a row"} from={0.06} to={0.94} />
		</>
	);
};

const S3 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.bank4;
	const cam = pb([
		...orbit(look, 8.0, 5.2, 2.25, 2.55, 0, 0.48),
		...orbit(look, 5.2, 3.8, -0.45, -0.20, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="bank4" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.bank4[1]} label={lang === 'id' ? "Piston ringan" : "Light pistons"} from={0.06} to={0.94} />
		</>
	);
};

const S4 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const r = ramp(p, 0.25, 0.75, 0.3);
	const act = r.q;
	const look = LOOK.bank4;
	const cam = pb([
		...orbit(look, 8.0, 5.2, 1.05, 0.75, 0, 0.48),
		...orbit(look, 5.2, 3.8, 0.51, 0.76, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="bank4" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.bank4[2]} label={lang === 'id' ? "17.000 rpm" : "17,000 rpm"} from={0.06} to={0.94} />
			<TimeTag show={r.slow} lang={lang} />
		</>
	);
};

const S5 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.bank4;
	const cam = pb([
		...orbit(look, 8.0, 5.2, 2.05, 2.35, 0, 0.48),
		...orbit(look, 5.2, 3.8, -0.29, -0.04, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="bank4" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.bank4[1]} label={lang === 'id' ? "Menyala bergantian" : "Firing in turn"} from={0.06} to={0.94} />
		</>
	);
};

const S6 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.bank4;
	const cam = pb([
		...orbit(look, 8.0, 5.2, 0.55, 0.25, 0, 0.48),
		...orbit(look, 5.2, 3.8, 0.91, 1.16, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="bank4" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.bank4[2]} label={lang === 'id' ? "Tenaga puncak 15.500 rpm" : "Peak power 15,500 rpm"} from={0.06} to={0.94} />
		</>
	);
};

const S7 = ({lang}: SceneProps) => {
	const {p, sec} = useScene();
	const act = p;
	const look = LOOK.bank4;
	const cam = pb([
		...orbit(look, 8.0, 5.2, 1.75, 2.05, 0, 0.48),
		...orbit(look, 5.2, 3.8, -0.05, 0.20, 0.52, 1, true),
	]);
	return (
		<>
			<Stage cam={cam}>
				<Rig kind="bank4" act={act} sec={sec} focus={undefined} mode={0} />
			</Stage>
			<Callout cam={cam} at={ANCHOR.bank4[1]} label={lang === 'id' ? "Kawasaki ZX-25R" : "Kawasaki ZX-25R"} from={0.06} to={0.94} />
			<PaperTag at={0.5} lines={{en: ['CUTAWAY', 'ENGINE LAB', 'No. 051'], id: ['BONGKAR PASANG', 'LAB MESIN', 'No. 051']}} />
		</>
	);
};

export default [S1, S2, S3, S4, S5, S6, S7];
