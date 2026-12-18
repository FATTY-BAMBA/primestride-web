import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as read } from 'node:fs';
import { createHash } from 'node:crypto';
const pub = 'public/construction/';
const cards = JSON.parse(read('src/content/zhoumei.ts','utf8').split('export const courts = ')[1].split(' as const;')[0]);
const h = read(pub+'zhoumei/review.html','utf8');
const data = JSON.parse(h.slice(h.indexOf('const data=')+11,h.indexOf(',D=id=>')));
const digest = b => createHash('sha256').update(b).digest('hex');
const add = k => cards.reduce((x,c)=>x+c[k],0);
test('the gallery, layer viewer and CAD vertices use the same image and coordinates',()=>{
  assert.deepEqual(cards.map(c=>c.id),['C-01','C-02','C-03','C-04']);
  assert.equal(digest(read(pub+'zhoumei/courts.png')), 'e70dba8cdabc9a1b17b4583cce277771132306075a51e426e5bd735e58713a42');
  assert.equal(digest(Buffer.from(h.match(/data:image\/png;base64,([^"]+)"/)[1],'base64')),digest(read(pub+'zhoumei/courts.png')));
  assert.equal(add('area').toFixed(2),'1027.66');
  assert.equal(add('perimeter').toFixed(2),'277.90');
  assert.equal(data.reduce((v,d)=>v+d.raw,0).toFixed(2),'1021.59');
  assert.deepEqual(data.map(c=>c.cad.length),[4,6,4,4]);
  cards.forEach((c,i)=>{
    assert.equal(c.id,data[i].id);
    assert.equal(c.area,data[i].final);
    assert.equal(c.outline,data[i].cad.map(p=>p.map(n=>n.toFixed(5)).join(',')).join(' '));
  });
});
test('all 15 selections map to the correct pre-verified download',()=>{
  const sums = JSON.parse(read('tests/helpers/zhoumei-exports.json','utf8'));
  assert.equal(sums.length,15);
  for(let bit=1;bit<16;bit++){
    const x=sums.find(row=>row.mask===bit);
    const take=cards.filter((_,i)=>bit & (1<<i));
    assert.equal(x.file,'zhoumei-'+bit+'.zip');
    assert.deepEqual(take.map(c=>c.id),x.courts);
    assert.ok(Math.abs(take.reduce((v,c)=>v+c.area,0)-x.area_m2)<1e-6);
    assert.equal(digest(read(pub+'zhoumei/exports/'+x.file)),x.sha256);
  }
});
test('the video and both subtitle tracks belong to the 20-second example',()=>{
  assert.match(read('src/components/ConstructionFilm.tsx','utf8'),/zhoumei: "00:20"/);
  const seconds=s=>s.split(':').reduce((t,x)=>t*60+Number(x),0);
  for (const file of ['zhoumei.vtt','zhoumei.zh.vtt']){
    const track = read(pub+file,'utf8');
    let last=0;
    for(const [,s,e] of track.matchAll(/^([\d:.]+) --> ([\d:.]+)$/gm)){
      assert.equal(seconds(s),last);
      assert.ok(seconds(e)>last);
      last=seconds(e);
    }
    assert.equal(last,20);
    assert.match(track,/1,027\.66/);
  }
});
