// node tools/city-textures.mjs out
// Default generated city sets. Totals exclude driver allocations, other scene
// materials and temporary decoded copies. The block column is a comparison.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const root=resolve(process.argv[2]??'out');
const city=await import(pathToFileURL(resolve(root,'src/worlds/first-words-city.js')));
const tiers=['low','medium','high'];
const rocks=[...city.CITY_FREE_ISLES,...city.CITY_DISTRICT_ISLES,city.CITY_COURT_ISLE,city.CITY_HERO_ISLE];
const mib=n=>(n/1048576).toFixed(2);
console.log('tier / unique files / JPEG MiB / RGBA8 with mips MiB / 16-byte 4x4 blocks with mips MiB');
for(const tier of tiers){
  const seen=new Set();
  let disk=0,rgba=0,block=0;
  function include(g,building){
    const maps={...city.CITY_GEN_TEX[tier],...(tier==='high'?g.hi:{})};
    for(const [name,size] of Object.entries(maps)){
      if(!size||(!building&&name==='e')||(name==='mr'&&g.metal===undefined))continue;
      const file=g.tex+'-'+name+size+'.jpg';
      if(seen.has(file))continue;
      const jpg=readFileSync(resolve(root,'city/tex',file));
      // Baseline or progressive JPEG. Skip segments including embedded thumbnails.
      assert.equal(jpg.readUInt16BE(0),0xffd8,file);
      let i=2;
      while(![0xffc0,0xffc2].includes(jpg.readUInt16BE(i))){
        assert.equal(jpg[i],255,file);
        i+=2+jpg.readUInt16BE(i+2);
      }
      assert.equal(jpg.readUInt16BE(i+5),size,file);
      assert.equal(jpg.readUInt16BE(i+7),size,file);
      disk+=jpg.length;
      seen.add(file);
      for(let s=size;s>0;s>>=1){
        rgba+=4*s*s;
        block+=16*Math.ceil(s/4)**2;
      }
    }
  }
  for(const hero of city.CITY_HEROES){
    const g=city.CITY_GEN[hero.name];
    if(g?.tex)include(g,true);
  }
  for(const p of rocks){
    if(p.from&&tiers.indexOf(p.from)>tiers.indexOf(tier))continue;
    const g=city.CITY_GEN_ISLES[p.isle];
    if(g)include(g,false);
  }
  console.log(tier,seen.size,mib(disk),mib(rgba),mib(block));
}
