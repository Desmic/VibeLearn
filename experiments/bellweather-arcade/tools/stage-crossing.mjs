import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Stage only browser assets. Default to the existing standalone Wind Garden.
const [from, to, mode = 'crossing'] = process.argv.slice(2);
if (!from || !to || !['crossing','city'].includes(mode))
  throw Error('Usage: node tools/stage-crossing.mjs <Vite output> <empty directory> [crossing|city]');
const city = mode === 'city';
const source = resolve(from), dest = resolve(to);
const files = ['assets', 'atelier', 'characters', 'crafted-portal', 'draco', 'fonts', 'kits',
  'landmarks', 'materials', 'portal', 'props', 'voice/manifest.json', 'voice/clips.json', 'PROVENANCE-authored.json'];
if (city) files.push('city', 'build.json');
const html = readFileSync(join(source, 'index.html'), 'utf8');
if (!html.includes('src="./assets/index-') || !files.every(f => existsSync(join(source, f)))) throw Error('Incomplete Vite build');
if (existsSync(dest) && readdirSync(dest).length) throw Error('Use a fresh destination for each release');
mkdirSync(dest, { recursive: true });
for (const file of files) cpSync(join(source, file), join(dest, file), { recursive: true });
const defaults = 'study=facade&portal=1&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&'+
  (city ? 'city=1&hud=world&dream=1&quality=high&level=city' : 'city=0&hud=world&dream=1&quality=high&lab=crossing');
const start = `<script>
{
  const url = new URL(location.href);
  for (const [k,v] of new URLSearchParams('${defaults}')) if (!url.searchParams.has(k)) url.searchParams.set(k,v);
  history.replaceState(history.state, '', url);
}
</script>`;
const title = city ? 'Bellweather · The First Words' : 'Bellweather · Wind Garden';
writeFileSync(join(dest, 'index.html'), html.replace(/<title>.*?<\/title>/, '<title>' + title + '</title>' + start));
