import {useState} from 'react'
import {Link} from 'react-router-dom'
import {catalog,names,matches} from '../data/catalog'
import {learningTracks} from '../data/roadmaps'
import {radarItems} from '../data/radar'
import {useHub} from '../state'
import {Mark,Favorite,Icon} from '../components/UI'
import {SectionTitle} from '../components/SectionTitle'
import type {SavedGroup} from '../types'

function readList(key:string){
 try{
  const items=JSON.parse(localStorage.getItem(key)||'[]')
  return Array.isArray(items)?items:[]
 }catch{return []}
}
function lastTrack(){
 try{
  const id=localStorage.getItem('nai-roadmap-current')
  const track=learningTracks.find(x=>x.id===id)
  if(!track)return
  const progress=JSON.parse(localStorage.getItem('nai-roadmap-progress')||'{}')?.[track.id]
  const count=track.stages.filter((_,i)=>Array.isArray(progress)&&progress.includes(i)).length
  return {track,count}
 }catch{return}
}

export function Workspace(){
 const {t,loc,favorites,comparisons}=useHub()
 const [group,setGroup]=useState<SavedGroup|'all'|'news'>('all')
 const [query,setQuery]=useState('')
 const keys=Object.keys(favorites) as SavedGroup[]
 const current=lastTrack(),bookmarks=readList('nai-radar-bookmarks')
 const news=radarItems.filter(x=>bookmarks.includes(x.id))
 const items=catalog.filter(x=>x.group!=='models'&&favorites[x.group].includes(x.id))
 const shown=items.filter(x=>(group==='all'||x.group===group)&&matches(query,x.search))
 const signals=news.filter(x=>(group==='all'||group==='news')&&matches(query,[...x.title,...x.summary,x.source].join(' ')))
 const filters=[['all',t('الكل','All'),items.length+news.length],...keys.map(k=>[k,loc(names[k]),favorites[k].length]),['news',t('الرادار','Radar'),news.length]]
 return <>
  <SectionTitle title={t('مساحتي','My workspace')} note={t('تقدّمك ومواردك محفوظة في هذا المتصفّح.','Progress and saved resources are stored in this browser.')}/>
  <div className="desk">
   <Link to={current?'/roadmaps?track='+current.track.id+'&resume=1':'/roadmaps'}>
    <Icon name="study"/><div><small>{current?t('آخر مسار','Last track'):t('مسارات التعلّم','Learning tracks')}</small>
    <h2>{current?loc(current.track.title):t('اختر مسارك الأول','Choose your first track')}</h2>
    {current&&<progress value={current.count} max={current.track.stages.length} aria-label={t('التقدّم','Progress')}/>}
    <p>{current?current.count+' / '+current.track.stages.length+' '+t('مراحل مكتملة','stages completed'):t('تصفّح المسارات وابدأ بالمرحلة الأولى.','Explore tracks and start your first stage.')}</p></div><Icon name="arrow"/>
   </Link>
   <Link to={comparisons.length?'/arena?view=saved':'/arena'}>
    <Icon name="chart"/><div><small>{t('مقارناتي','My comparisons')}</small>
    <h2>{comparisons.length?t('المقارنات المحفوظة','Saved comparisons')+' ('+comparisons.length+')':t('قارن بين النماذج','Compare models')}</h2>
    <p>{comparisons.length?t('راجع النتائج والتكلفة.','Review performance and cost.'):t('احفظ المقارنة للرجوع إليها هنا.','Save a comparison to find it here.')}</p></div><Icon name="arrow"/>
   </Link>
  </div>
  <div className="saved-head"><h2>{t('المحفوظات','Saved items')}</h2>
   <input type="search" placeholder={t('بحث في المحفوظات','Search saved items')} aria-label={t('بحث في المحفوظات','Search saved items')} value={query} onChange={e=>setQuery(e.target.value)}/>
  </div>
  <div className="model-tabs"><nav>{filters.map(([k,label,count])=><button key={k} aria-pressed={group===k} className={group===k?'active':''} onClick={()=>setGroup(k as typeof group)}>{label} · {count}</button>)}</nav></div>
  <div className="saved-list">
   {shown.map(x=><article key={x.href}><Mark group={x.group} id={x.id} category={x.category} color={x.color}/><Link to={x.href}><b>{loc(x.title)}</b><p>{loc(x.desc)}</p></Link><Favorite group={x.group as SavedGroup} id={x.id}/></article>)}
   {signals.map(x=><article key={x.id}><Icon name="globe"/><Link to={'/radar?signal='+x.id}><b>{loc(x.title)}</b><p>{x.source} · {x.date}</p></Link></article>)}
   {!signals.length&&!shown.length&&<div className="saved-empty">{query?<><p>{t('لا توجد نتائج مطابقة.','No matches.')}</p><button className="button" onClick={()=>setQuery('')}>{t('مسح البحث','Clear search')}</button></>:<>
    <p>{t('اضغط على علامة الحفظ بجانب أي مورد ليظهر هنا.','Bookmark a resource to see it here.')}</p>
    <Link className="button primary" to={group==='news'?'/radar':group==='all'?'/tools':'/'+group}>{t('استكشف الموارد','Browse resources')}</Link></>}</div>}
  </div>
 </>
}
