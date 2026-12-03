import {categories, safeUrl, escape as e} from './lib.mjs';
export const canonical='https://hilt21.github.io/';
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const text=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&!/[\r\n<>]/.test(v);
const repoName=/^[A-Za-z0-9_.-]+$/;

export function activityMap(config, curated, catalog, snapshot={}){
  if(config?.schemaVersion!==1||!Array.isArray(config.routes)||!config.routes.length)throw Error('Invalid activity route schema');
  if(!Array.isArray(curated)||catalog.owner!=='hilt21')throw Error('Invalid curated catalog owner');
  const projects=curated.map(p=>{
    if(!slug.test(p.id)||!text(p.name)||!text(p.description)||!Object.hasOwn(categories,p.category)||!safeUrl(p.url))throw Error('Invalid visible project: '+p.id);
    if(p.repo&&(!repoName.test(p.repo)||p.repo==='.'||p.repo==='..'))throw Error('Invalid curated public repository: '+p.id);
    const repo=p.repo?'https://github.com/'+catalog.owner+'/'+p.repo:null;
    const same=repo&&new URL(p.url).href.replace(/\/$/,'')===repo;
    const destinations=[{kind:new URL(p.url).hostname==='github.com'?'repository':'website',url:p.url,access:p.access?'authorization-required':'public'}];
    if(repo&&!same)destinations.push({kind:'repository',url:repo,access:'public'});
    return {id:p.id,title:p.name,description:p.description,category:p.category,page:canonical+'#index-'+p.id,destinations};
  });
  const byId=new Map(projects.map(p=>[p.id,p]));
  const profile=config.profile;
  if(!text(profile?.name)||!text(profile?.description)||profile?.github!=='https://github.com/'+catalog.owner||!byId.has(profile.aboutProject))throw Error('Invalid public profile');
  const ids=new Set();
  const routes=config.routes.map(r=>{
    if(!slug.test(r.id)||ids.has(r.id)||![r.title,r.code,r.summary,r.useWhen].every(text)||!Array.isArray(r.projects)||!r.projects.length||new Set(r.projects).size!==r.projects.length)throw Error('Invalid or duplicate route: '+r.id);
    ids.add(r.id);
    for(const id of r.projects)if(!byId.has(id))throw Error('Route '+r.id+' references a missing or hidden project: '+id);
    return {id:r.id,code:r.code,title:r.title,summary:r.summary,useWhen:r.useWhen,page:canonical+'#route-'+r.id,projectIds:r.projects};
  });
  return {
    schemaVersion:1, canonical,
    scope:'Curated public activity only; not a complete repository or private-work inventory. Links can lead to separately protected sites.',
    profile:{name:profile.name,description:profile.description,github:profile.github,about:byId.get(profile.aboutProject).destinations[0].url},
    discovery:{lastPublishedSnapshot:snapshot.lastSuccessfulSync??null,policy:'Discovery does not publish projects. Only visible curated records enter this map.'},
    routes,projects
  };
}

export function renderRoutes(model) {
  const byId=new Map(model.projects.map(p=>[p.id,p]));
  const cards=model.routes.map(r=>{
    const stops=r.projectIds.map(id=>{
      const p=byId.get(id);
      const l=p.destinations.map(d=>'<a href="'+e(d.url)+'">'+(d.kind==='repository'?'源码':'网站')+(d.access==='authorization-required'?' · 需授权':'')+'</a>').join('');
      return '<li><h3><a href="#index-'+e(p.id)+'">'+e(p.title)+'</a></h3><p>'+e(p.description)+'</p><div class="route-links">'+l+'</div></li>';
    }).join('');
    return '<details class="intent-card" id="route-'+e(r.id)+'"><summary><span class="mono intent-code">'+e(r.code)+'</span><strong>'+e(r.title)+'</strong><span class="intent-summary">'+e(r.summary)+'</span></summary><p class="intent-when">'+e(r.useWhen)+'</p><ol>'+stops+'</ol></details>';
  }).join('');
  return '<section class="intent-section" id="activity" aria-labelledby="intent-title"><div class="section-heading"><div><p class="section-label">ACTIVITY ROUTER</p><h2 id="intent-title">今天要去哪<span class="heading-dot">？</span></h2></div><p class="section-aside">先选一条路线，再看项目、站点和源码。</p></div><div class="intent-grid">'+cards+'</div><div class="agent-entry"><div><strong>给 Agent 的导航入口</strong><p>先看公开活动的边界和使用说明，再从 JSON 选择路线，不用逐页抓取。</p></div><div class="route-links"><a href="llms.txt">阅读入口说明</a><a href="activity-map.json">读取活动索引 JSON</a></div></div></section>';
}

export function renderAgentEntry(model){
  return '# '+model.profile.name+' · Activity Map\n\n> '+model.profile.description+'\n\n'
    +'This is the canonical curated index of public activities. It does not enumerate private work, grant access to restricted destinations, or establish a project status. Some links require authorization.\n\n'
    +'## Read first\n\n- [Activity map JSON v1]('+canonical+'activity-map.json): stable route IDs, ordered project IDs, descriptions, URLs, and destination access.\n'
    +'- [About '+model.profile.name+']('+model.profile.about+'): public professional profile.\n'
    +'- [GitHub]('+model.profile.github+'): live public repository inventory; not all repositories are curated projects.\n\n'
    +'## Choose a route\n\n'
    +model.routes.map(r=>'- ['+r.title+']('+r.page+'): '+r.useWhen+' Start with '+r.projectIds[0]+'.').join('\n')
    +'\n\nResolve projectIds against projects[]. Prefer a linked primary source over this index for project-specific facts. The discovery timestamp means the last published discovery snapshot, not last activity.\n';
}
