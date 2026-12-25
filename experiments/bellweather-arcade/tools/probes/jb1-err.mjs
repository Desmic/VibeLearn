// (task JB1) does the page start, and if not, what stops it, with its stack: node jb1-err.mjs <build>/out [query]   (through the lock like every window)
import { openGame, takeLock } from './lib/player.mjs';
const [root, q = 'film=0'] = process.argv.slice(2), back = await takeLock('jb1');
const prep = page => { page.on('pageerror', e => console.log('STACK', e.stack)); setTimeout(() => page.close().catch(() => {}), 100000).unref(); };
try { const g = await openGame({ root, out: 'E:/Projects/VibeLearn/_scratch_review/jb1/err', query: Object.fromEntries(new URLSearchParams(q)), prep }); await g.wait(8000); await g.still('starts'); console.log('IT STARTS', JSON.stringify(await g.state())); await g.close(); } catch (e) { console.log('NOT STARTED', String(e).slice(0, 300)); } finally { back(); }
