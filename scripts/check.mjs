import {readFile} from 'node:fs/promises';import assert from 'node:assert/strict';import {visibleProjects} from './lib.mjs';const config=JSON.parse(await readFile('data/sites.json','utf8'));const snapshot=JSON.parse(await readFile('data/discovered.json','utf8'));const html=await readFile('index.html','utf8');const projects=visibleProjects(config,snapshot);for(const p of projects){assert(html.includes(`id="index-${p.id}"`));assert(html.includes(p.url.replaceAll('&','&amp;')));}assert.equal((html.match(/<h1\b/g)||[]).length,1);for(const file of ['assets/style.css','assets/app.js','assets/favicon.svg','assets/social.png','assets/fonts/dm-sans-regular.ttf','assets/fonts/dm-sans-bold.ttf','assets/fonts/OFL.txt','robots.txt','sitemap.xml'])await readFile(file);assert(!html.includes('Hello World'));assert(!html.includes('javascript:'));console.log(`Static integrity passed: ${projects.length} curated destinations, assets, SEO, no placeholder content.`);

const {activityMap,renderAgentEntry}=await import('./activity.mjs');
const read=name=>readFile(name,'utf8');
const model=activityMap(JSON.parse(await read('data/routes.json')),projects,config,snapshot);
assert.deepEqual(JSON.parse(await read('activity-map.json')),model);
assert.equal(await read('llms.txt'),renderAgentEntry(model));
for(const r of model.routes){assert(html.includes('id="route-'+r.id+'"'));for(const id of r.projectIds)assert(html.includes('id="index-'+id+'"'));}
for(const file of ['index.html','activity-map.json','llms.txt'])assert.equal(await read(file),await read('dist/'+file));
console.log('Activity router integrity passed: HTML, JSON, llms.txt and dist agree.');
