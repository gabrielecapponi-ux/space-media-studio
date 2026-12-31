import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {turn,chapterAt,chapters,selectSource,ramp} from '../src/space-motion.js';
import {buildIdeaMessage} from '../src/idea-briefs.js';
// All intermediate frames are transitions, never resting reading positions.
assert.match(readFileSync('src/regia.css','utf8'), /scroll-snap-type:\s*y mandatory/);
const landing=readFileSync('index.html','utf8');
const alternate=readFileSync('atelier.html','utf8');
assert.equal(alternate.replace('    <meta name="robots" content="noindex,nofollow">\n',''),landing);
for (const id of chapters) assert.ok(landing.includes('<section id="'+id+'"'));
for(const id of chapters.slice(1,-1)){
  assert.ok(landing.includes('id="atelier-idea-'+id+'"'));
  assert.ok(landing.includes('href="#atelier-idea-'+id+'"'));
}
assert.equal(landing.match(/data-idea-form/g).length,5);
assert.equal(landing.match(/data-reel-scene=/g).length,5);
assert.equal(buildIdeaMessage('Web','   '),'');
assert.ok(buildIdeaMessage('Web','Un negozio online').includes('Un negozio online'));
for(const path of ['index.html','atelier.html','public/showcase/index.html','public/showcase/showcase.js']){
  assert.doesNotMatch(readFileSync(path,'utf8'),/[↗↘→↑↓←▷]/u);
}
for (const i of [1,2,3,4,5]){
  let radius=0;
  for(let f=0;f<=100;f++){
    const t=i+f/100;
    const frame=turn(t);
    if(frame){
      assert.equal(frame.from,i);assert.equal(frame.to,i+1);
      assert.ok(frame.iris>=radius);radius=frame.iris;
      if(f===50)assert.ok(frame.out===1&&frame.into===1);
    }
    assert.equal(chapterAt(t,false),Math.round(t));
  }
  assert.equal(radius,1);
  assert.equal(turn(i),null);
}
assert.equal(chapterAt(.69,true),0);assert.equal(chapterAt(.85,true),1);
assert.deepEqual([ramp(0,.1,.9),ramp(.5,.1,.9),ramp(1,.1,.9)],[0,.5,1]);
const film={dataset:{srcTouch:'lite',srcMobile:'portrait',srcDesktop:'large',srcHd:'hd',srcCompact:'small'}};
assert.deepEqual([[true,true,true],[true,false,true],[false,false,false],[false,true,true],[false,false,true]]
  .map(args=>selectSource(film,...args)),['lite','portrait','large','small','hd']);
console.log('PASS Space scroll geometry, chapter IDs, motion preferences, five form and demo paths, source selection and accessible text');
