import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {activityMap, renderAgentEntry, renderRoutes} from './activity.mjs';
import {visibleProjects} from './lib.mjs';
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const config=read('data/routes.json'), catalog=read('data/sites.json'), snapshot=read('data/discovered.json');
const build=(opts=config,source=catalog,discovery=snapshot)=>activityMap(opts,visibleProjects(source,discovery),source,discovery);

test('route ordering, canonical URLs and cross references share one model',()=>{
  const result=build();
  assert.deepEqual(result.routes.map(r=>r.id),['rail-research','agent-engineering','read-and-connect','use-and-experiment']);
  assert.deepEqual(result.routes.map(r=>r.projectIds[0]),['state-of-rail','project-router','about','pm-workbench']);
  const html=renderRoutes(result), intro=renderAgentEntry(result);
  for(const r of result.routes){
    assert.ok(html.includes('id="route-'+r.id+'"'));
    assert.ok(intro.includes(r.page));
    for(const id of r.projectIds)assert.ok(result.projects.some(p=>p.id===id));
  }
  assert.equal((html.match(/<details\b/g)||[]).length,result.routes.length);
  assert.ok(!html.includes(' open>'));
});

test('unapproved discovery candidates and invisible records never reach public output',()=>{
  const s=structuredClone(snapshot), c=structuredClone(catalog);
  s.repositories.push({name:'UNAPPROVED_SENTINEL',pagesUrl:'https://example.org/unapproved'});
  s.candidates.push({repo:'UNAPPROVED_SENTINEL',url:'https://example.org/unapproved',visible:false});
  c.projects.push({id:'hidden-sentinel',name:'HIDDEN_SENTINEL',description:'hidden',repo:'sample',category:'lab',visible:false,order:99,url:'https://example.org/hidden'});
  const out=build(config,c,s);
  for(const artifact of [JSON.stringify(out),renderRoutes(out),renderAgentEntry(out)])
    assert.doesNotMatch(artifact,/UNAPPROVED_SENTINEL|HIDDEN_SENTINEL|example\.org\//);
});

test('explicit website and source links stay distinct; restricted access is preserved',()=>{
  const m=build(), project=id=>m.projects.find(p=>p.id===id);
  assert.deepEqual(project('pm-workbench').destinations.map(d=>d.kind),['website','repository']);
  assert.equal(project('ai-mls').destinations[0].access,'authorization-required');
  assert.equal(project('ai-mls').destinations[1].access,'public');
  assert.equal(project('em-brake').destinations.length,1);
  assert.equal(project('project-router').destinations.length,1);
});

test('missing, hidden and duplicate route references fail closed',()=>{
  const invalid=structuredClone(config);
  invalid.routes[0].projects.push('nonexistent');
  assert.throws(()=>build(invalid),/missing or hidden/);
  const hidden=structuredClone(catalog); hidden.projects.find(x=>x.id==='state-of-rail').visible=false;
  assert.throws(()=>build(config,hidden),/missing or hidden/);
  const duplicate=structuredClone(config); duplicate.routes.push(duplicate.routes[0]);
  assert.throws(()=>build(duplicate),/duplicate route/);
});

test('unsafe repository path and markup in route config are rejected',()=>{
  const bad=structuredClone(catalog); bad.projects.find(x=>x.id==='about').repo='../opaque';
  assert.throws(()=>build(config,bad),/Invalid curated public repository/);
  const route=structuredClone(config); route.routes[0].title='<script>';
  assert.throws(()=>build(route),/Invalid or duplicate route/);
});
