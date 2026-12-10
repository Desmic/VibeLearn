// Task H0: the Peal's rank on Zip's scarf (lit bells), close frames from behind and the side (dist/, quality=low)
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm','.png':'image/png','.jpg':'image/jpeg'};
const root=process.argv[2]||'dist', out=process.argv[3]||'charm';fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);if(!fs.existsSync(f)||!fs.statSync(f).isFile()){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':types[path.extname(f)]??'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0);
const base='http://localhost:'+srv.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:844,height:390}}); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
await pg.goto(base+'/?study=facade&portal=crafted&architecture=atelier&finish=daylight&palette=ceramic&form=swept-clean&character=courier&look=sunlit&setting=city&districts=terraces&surface=illustrated&render=painted&quality=low&auto=0&title=0&capture=1&beat=skiff'); await pg.waitForTimeout(40000);
await pg.evaluate(()=>window.__arcade.simulate(3));
for (const n of [0,3,7]) {
  await pg.evaluate(n=>window.__vlDebug.zipRig?.charms(n,false),n);
  for (const [yaw,tag] of [[3.14,'back'],[1.9,'side']]) {
    await pg.evaluate(([y])=>window.__arcade.pose(-4,-10,y,.15,3.2,y),[yaw]); await pg.evaluate(()=>window.__arcade.simulate(2)); await pg.waitForTimeout(800); await pg.evaluate(()=>window.__arcade.simulate(.05)); await pg.waitForTimeout(400);
    await pg.screenshot({path:`${out}/charm-${n}-${tag}.png`});
  }
}
console.log('errors',errs.slice(0,3)); await b.close(); srv.close();
