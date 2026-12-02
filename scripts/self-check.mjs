import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeKeys,frontIds,facing,stories} from '../dist/content.js';
const keys=makeKeys();
assert.equal(keys.length,90);
assert.equal(new Set(keys.map(k=>k.id)).size,90);
assert.equal(frontIds.map(id=>stories[id].legend).join(''),'PORTFOLIO');
for(const key of keys){
  assert.ok(Number.isFinite(key.lat)&&Number.isFinite(key.lon));
  assert.ok(Math.abs(facing(key.lat,key.lon,-key.lat,-key.lon)-1)<1e-12,`${key.id} must face the viewer when focused`);
  assert.ok(key.title&&key.text);
}
for(const id of ['projects','about','process','contact','python','gis','ml','three','js','css','field','data'])assert.ok(keys.some(k=>k.id===id),`${id} needs a real key`);
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../dist/style.css',import.meta.url),'utf8');
const data=readFileSync(new URL('../dist/content.js',import.meta.url),'utf8');
assert.ok(!/debbie|hello@|50 apps|30 brands/i.test(html+data));
assert.ok(css.includes('prefers-reduced-motion'));
assert.ok(html.includes('ibaad.sidik1@gmail.com'));
assert.equal((html.match(/<section\b/g)||[]).length,1);
console.log('PASS: 90 unique keycaps; PORTFOLIO layout; every focus rotation; navigation targets; personal content; reduced motion; single hero.');
