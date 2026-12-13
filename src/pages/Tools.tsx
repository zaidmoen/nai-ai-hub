import {SectionTitle} from '../components/SectionTitle'
import {useState,type CSSProperties} from 'react';
import {useSearchParams} from 'react-router-dom';
import {tools,cats,matches} from '../data/catalog';
import {useHub} from '../state';
import {Favorite,Mark,Modal,Icon,asset} from '../components/UI';
import {SearchField,CategoryRail,EmptyResults} from '../components/Discovery';
import '../home.css';import '../tools-hub.css';
const groups=[...new Set(tools.map(x=>x.category))].map(id=>({id,count:tools.filter(x=>x.category===id).length}));

export function Tools(){
 const {t,loc,favorites}=useHub(),[params,setParams]=useSearchParams(),[query,setQuery]=useState(''),[category,setCategory]=useState('all'),[saved,setSaved]=useState(false),[sort,setSort]=useState('default'),[compare,setCompare]=useState<number[]>([]),[show,setShow]=useState(false),[layout,setLayout]=useState<'grid'|'list'>('grid');
 const detail=tools.find(x=>String(x.id)===params.get('resource'));
 const rows=tools.filter(x=>(category==='all'||x.category===category)&&(!saved||favorites.tools.includes(x.id))&&matches(query,[x.name,...x.desc,...x.use,...(cats[x.category]||[])].join(' ')));
 if(sort==='name')rows.sort((a,b)=>a.name.localeCompare(b.name));
 const reset=()=>{setQuery('');setCategory('all');setSaved(false);setSort('default')};
 const toggleCompare=(id:number)=>setCompare(v=>v.includes(id)?v.filter(i=>i!==id):v.length<3?[...v,id]:v);
 return <div className="tools-hub">
 <SectionTitle title={t("دليل الأدوات","AI tools")} note={t("ابحث حسب المهمة أو قارن بين ثلاث أدوات.","Find a tool by task or compare up to three.")}> <span>{tools.length} {t("أداة","tools")} · {groups.length} {t("تصنيفات","categories")}</span></SectionTitle>
 <div className="tools-hub-workspace"><aside className="tools-hub-sidebar"><h2>{t('التصنيفات','Categories')}</h2><CategoryRail items={groups} value={category} onChange={setCategory}/><div className="tools-hub-compare-note"><Icon name="chart"/><b>{t('اختر أدواتك بوضوح','Find your fit')}</b><p>{t('حدد أداتين أو ثلاثًا لمقارنة الاستخدامات جنبًا إلى جنب.','Select two or three tools to compare their use cases side by side.')}</p></div></aside>
 <section className="tools-hub-results"><div className="tools-hub-toolbar"><SearchField value={query} onChange={setQuery} placeholder={t('ابحث عن أداة أو مجال أو استخدام...','Search for a tool, category, or use case...')}/><select value={sort} aria-label={t('ترتيب الأدوات','Sort tools')} onChange={e=>setSort(e.target.value)}><option value="default">{t('الترتيب الأصلي','Default order')}</option><option value="name">{t('حسب الاسم','Name: A–Z')}</option></select><div className="tools-hub-views" role="group" aria-label={t('طريقة العرض','View mode')}><button aria-pressed={layout==='grid'} aria-label={t('شبكة','Grid')} onClick={()=>setLayout('grid')}><Icon name="frontend"/></button><button aria-pressed={layout==='list'} aria-label={t('قائمة','List')} onClick={()=>setLayout('list')}><Icon name="documentation"/></button></div></div>
 <div className="tools-hub-result-meta"><span role="status">{rows.length} {t('أداة','tools')} <span> / {category==='all'?t('كل المجالات','All categories'):loc(cats[category]||[category,category])}</span></span><button className={'tools-hub-saved '+(saved?'active':'')} aria-pressed={saved} onClick={()=>setSaved(v=>!v)}><Icon name="bookmark"/>{t('محفوظاتي','Saved')} <b>{favorites.tools.length}</b></button></div>

 <div className={'tools-hub-grid '+(layout==='list'?'as-list':'')}>{rows.map(x=><article className="tools-hub-card" key={x.id} style={{'--tool-color':x.color} as CSSProperties}><div className="tools-hub-card-head"><Mark group="tools" id={x.id} category={x.category} color={x.color}/><h2><button onClick={()=>setParams({resource:String(x.id)})}>{x.name}</button></h2><div className="tools-hub-card-quick"><a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={t('افتح الموقع الرسمي لـ ','Open official site for ')+x.name}><svg className="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/></svg></a><Favorite group="tools" id={x.id}/></div></div><p>{loc(x.desc)}</p><div className="tools-hub-card-tags"><span>{loc(cats[x.category]||[x.category,x.category])}</span></div><div className="tools-hub-card-actions"><button onClick={()=>setParams({resource:String(x.id)})}>{t('الاستخدامات والتفاصيل','Use cases & details')}<Icon name="arrow"/></button><button className={compare.includes(x.id)?'chosen':''} aria-pressed={compare.includes(x.id)} disabled={!compare.includes(x.id)&&compare.length>=3} onClick={()=>toggleCompare(x.id)}><Icon name={compare.includes(x.id)?'check':'chart'}/>{t('قارن','Compare')}</button></div></article>)}</div>
 {!rows.length&&<EmptyResults reset={reset}/>}
 </section></div>
  {compare.length>0&&<div className="compare-bar"><span>{compare.map(id=>tools.find(x=>x.id===id)?.name).join(' · ')}</span><button className="button" onClick={()=>setCompare([])}>{t('مسح','Clear')}</button><button className="button primary" disabled={compare.length<2} onClick={()=>setShow(true)}>{t('قارن الأدوات','Compare tools')} ({compare.length}/3)</button></div>}
 {detail&&<Modal title={detail.name} onClose={()=>setParams({})}><div className="inline-mark"><Mark group="tools" id={detail.id} category={detail.category} color={detail.color}/><Favorite group="tools" id={detail.id}/></div><p>{loc(detail.desc)}</p><h3>{t('كيف تستفيد منها','Try this')}</h3><p>{loc(detail.use)}</p><a className="button primary" href={detail.url} target="_blank" rel="noreferrer">{t('الموقع الرسمي','Official site')} ↗</a></Modal>}
 {show&&<Modal title={t('مقارنة الأدوات','Tool comparison')} onClose={()=>setShow(false)}><div className="comparison-grid">{compare.map(id=>{const x=tools.find(x=>x.id===id)!;return <article className="panel" key={id}><Mark group="tools" id={id} category={x.category} color={x.color}/><h3>{x.name}</h3><p>{loc(x.desc)}</p><p>{loc(x.use)}</p><a href={x.url} target="_blank" rel="noreferrer">{t('المصدر','Website')} ↗</a></article>})}</div></Modal>}
 </div>
}
