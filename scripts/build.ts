// Usage: node scripts/build.ts <episode id> [en|id ...]  ->  out/<week>__<slug>.<lang>.mp4
import {execFileSync} from 'node:child_process';
import {mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {LANGS, readJson, readMeta} from './lib.ts';
import {LOOKS, type Lang, type Look, type RenderProps} from '../src/types.ts';

/** The narrator: English alternates Andrew (odd slots) and Ava (even slots) by the episode's folder number, so the
 * channel has two voices in turn; Indonesian is always Ardi. Picked by the owner from samples on 2026-11-23. */
export const voiceFor = (id: string, lang: Lang): {voice: string; rate: string} => {
	if (lang === 'id') return {voice: 'id-ID-ArdiNeural', rate: '+10%'};
	const slot = Number(id.split('/')[1]?.split('-')[0]) || 1;
	return slot % 2 ? {voice: 'en-US-AndrewMultilingualNeural', rate: '+10%'} : {voice: 'en-US-AvaMultilingualNeural', rate: '+8%'};
};
const FPS = 30;
const PAUSE = 0.35; // seconds of breathing room after each scene's narration
/** Remotion's default 30 s for a frame is too short on the CI runners once a scene loads a generated 3D model
 * (public/models/*.glb): the first frame waits for the model to load and has taken over 30 s there. */
const RENDER_TIMEOUT_MS = 120_000;

/** Words wrapped in *asterisks* in the narration are highlighted in the captions. */
export const highlights = (text: string): string[] => [...text.matchAll(/\*([^*]+)\*/g)].flatMap((m) => m[1].toLowerCase().split(/\s+/));

const seconds = (file: string) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());

/** Where a render of this episode and language lands, also the asset name in the `videos` release. */
export const videoFile = (id: string, lang: Lang) => `out/${id.replace('/', '__')}.${lang}.mp4`;

/** One pass over the mixed sound (voice, bed, effects): gentle compression so the voice sits on top, then a steady
 * -14 LUFS, the loudness YouTube and Instagram play at. The picture is copied untouched. */
export const MASTER = 'highpass=f=60,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=150:makeup=1.5,loudnorm=I=-14:TP=-1.5:LRA=11';
const master = (file: string) => {
	const tmp = file.replace(/\.mp4$/, '.master.mp4');
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-c:v', 'copy', '-af', MASTER, '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', tmp]);
	renameSync(tmp, file);
};

/** look: render in another style than the episode's own (samples); the file name then carries the look. */
export const build = (id: string, lang: Lang, look?: Look): string => {
	const meta = readMeta(id);
	const base = `tts/${id}/${lang}`;
	const items = meta.scenes.map((s, i) => ({text: s[lang].replaceAll('*', ''), out: `public/${base}/${i}`}));
	execFileSync('python3', ['scripts/tts.py'], {input: JSON.stringify({...voiceFor(id, lang), items}), stdio: ['pipe', 'inherit', 'inherit']});

	const props: RenderProps = {
		id,
		lang,
		// a different look per language (strategy.json looks) so the two channels never upload the same picture
		look: look ?? meta.look ?? readJson<{looks?: Partial<Record<Lang, Look>>}>('strategy.json', {}).looks?.[lang] ?? 'workshop',
		scenes: items.map((it, i) => ({
			audio: `${base}/${i}.mp3`,
			words: JSON.parse(readFileSync(`${it.out}.json`, 'utf8')),
			frames: Math.ceil((seconds(`${it.out}.mp3`) + PAUSE) * FPS),
			hl: highlights(meta.scenes[i][lang]),
		})),
	};
	mkdirSync('out', {recursive: true});
	const name = videoFile(id, lang).replace(/\.mp4$/, '') + (look ? `.${look}` : '');
	writeFileSync(`${name}.props.json`, JSON.stringify(props));
	const browser = process.env.REMOTION_BROWSER ? [`--browser-executable=${process.env.REMOTION_BROWSER}`] : [];
	execFileSync('npx', ['remotion', 'render', 'src/index.ts', 'Episode', `${name}.mp4`, `--props=${name}.props.json`, '--gl=swangle', '--scale=0.6666666666666666', `--timeout=${RENDER_TIMEOUT_MS}`, ...browser], {stdio: 'inherit'});
	master(`${name}.mp4`);
	return `${name}.mp4`;
};

if (import.meta.main) {
	// node scripts/build.ts <episode id> [en|id ...] [--look workshop|golden|editorial|blueprint]
	const args = process.argv.slice(2);
	const look = args.includes('--look') ? (args.splice(args.indexOf('--look'), 2)[1] as Look) : undefined;
	if (look && !LOOKS.includes(look)) throw new Error(`unknown look ${look}: ${LOOKS.join(', ')}`);
	const [id, ...langs] = args;
	if (!id) throw new Error('usage: node scripts/build.ts <episode id> [en|id ...] [--look name]');
	for (const lang of (langs.length ? langs : LANGS) as Lang[]) console.log(build(id, lang, look));
}
