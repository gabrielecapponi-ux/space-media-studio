import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {transition,chapterAt,chapters,selectSource,ramp} from '../src/space-motion.js';
import {buildIdeaMessage} from '../src/idea-briefs.js';
const landing=readFileSync('index.html','utf8');
const alternate=readFileSync('atelier.html','utf8');
assert.equal(alternate.replace('    <meta name="robots" content="noindex,nofollow">\n',''),landing);
assert.match(readFileSync('src/regia.css','utf8'), /scroll-snap-type:\s*y mandatory/);
assert.equal(chapters.length,9);
assert.deepEqual([...landing.matchAll(/<section id="(\w+)"/g)].map(m=>m[1]),chapters);
for(const id of chapters.slice(1,-1)){
  assert.ok(landing.includes('id="atelier-idea-'+id+'"'));
  assert.ok(landing.includes('href="#atelier-idea-'+id+'"'));
}
const ids=[...landing.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const m of landing.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
const schema=JSON.parse(landing.match(/ld\+json">([^<]+)/)[1]);
assert.equal(schema.hasOfferCatalog.itemListElement.length,7);
for(const label of ['Meta Ads','ChatGPT','Google','Eventi privati','aziendali','Instagram','Facebook'])assert.ok(landing.includes(label));
assert.equal(landing.match(/data-idea-form/g).length,7);
assert.equal(landing.match(/data-reel-scene=/g).length,5);
assert.doesNotMatch(landing,/space-opening|id="studio"/);
assert.equal(buildIdeaMessage('Web','   '),'');
assert.ok(buildIdeaMessage('Eventi','Una festa in giardino').includes('Una festa in giardino'));
for(const path of ['index.html','atelier.html','public/showcase/index.html','public/showcase/showcase.js']){
  assert.doesNotMatch(readFileSync(path,'utf8'),/[↗↘→↑↓←▷]/u);
}
for (const [i] of chapters.entries()){
  let visibility=1;
  for(let f=0;f<=100;f++){
    const d=f/100;
    const a=transition(d),b=transition(-d);
    assert.ok(a.text<=visibility&&a.text===b.text);
    assert.ok(a.scale>=1&&b.scale>=1);
    assert.ok(a.shift===-b.shift);
    visibility=a.text;
    assert.equal(chapterAt(i+d),Math.min(8,Math.round(i+d)));
  }
  assert.equal(visibility,0);
  assert.equal(transition(0).text,1);
}
assert.deepEqual([ramp(0,.1,.9),ramp(.5,.1,.9),ramp(1,.1,.9)],[0,.5,1]);
const film={dataset:{srcTouch:'lite',srcMobile:'portrait',srcDesktop:'large',srcHd:'hd',srcCompact:'small'}};
assert.deepEqual([[true,true,true],[true,false,true],[false,false,false],[false,true,true],[false,false,true]]
  .map(args=>selectSource(film,...args)),['lite','portrait','large','small','hd']);
console.log('PASS Space scene order, transition visibility, seven briefs, service markup, motion controls and five demos');
