import {catalog,names,norm} from '../data/catalog'
import {learningTracks} from '../data/roadmaps'
import {radarItems} from '../data/radar'
import type {L, Resource} from '../types'

export const nav = [
 ['/', 'globe', 'الرئيسية', 'Home'],
 ['/tools','assist','الأدوات','AI Tools'],
 ['/prompts','terminal','البرومبتات','Prompt Studio'],
 ['/skills','layers','المهارات','Skills Hub'],
 ['/mcp','plug','تكاملات MCP','MCP Hub'],
 ['/arena','chart','ساحة النماذج','Model Arena'],
 ['/roadmaps','study','مسارات التعلم','Roadmaps'],
 ['/radar','globe','رادار الذكاء','AI Radar'],
 ['/workspace','folder','مساحتي','Workspace']
]
export const groups:Record<string,L> = {
 all:['الكل','All'], pages:['الصفحات','Pages'], ...names,
 tracks:['المسارات','Tracks'], news:['الرادار','Radar']
}
type Entry = {href:string; title:L; icon:string; group:string; extra:string; resource?:Resource}
const entries:Entry[] = [
 ...nav.map(([href,icon,ar,en],i)=>({href,icon,title:[ar,en],group:'pages',
 extra:['Overview','tools','استوديو التوجيه','مركز المهارات','خوادم','مقارنة','Learning Roadmaps','أخبار','المحفوظات saved'][i]})),
 ...learningTracks.map(x=>({href:'/roadmaps?track='+x.id,title:x.title,group:'tracks',icon:x.icon,
 extra:[...x.subtitle,...x.stages.flatMap(s=>[...s.title,...s.topics.flat()])].join(' ')})),
 ...radarItems.map(x=>({href:'/radar?signal='+x.id,title:x.title,group:'news',icon:'globe',
 extra:[...x.summary,x.source,x.date].join(' ')})),
 ...catalog.map(resource=>({resource,href:resource.href,title:resource.title,icon:'',group:resource.group,extra:resource.search}))
]
const index=entries.map(item=>({...item,titles:item.title.map(norm),text:norm([...item.title,...groups[item.group],item.extra].join(' '))}))
export function search(query:string,group:string){
 const q=norm(query), words=q.split(/\s+/)
 const pool=index.filter(x=>group==='all'||x.group===group)
 if(!q)return group==='all'?pool.filter(x=>x.group==='pages'):pool
 function rank(x:typeof index[number]){
   if(x.titles.includes(q))return 4
   if(x.titles.some(t=>t.startsWith(q)))return 3
   if(x.titles.some(t=>t.includes(q)))return 2
   return words.every(w=>x.titles.some(t=>t.includes(w)))?1:0
 }
 return pool.filter(x=>words.every(w=>x.text.includes(w))).sort((a,b)=>rank(b)-rank(a))
}
