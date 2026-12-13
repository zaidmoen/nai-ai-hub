import {useEffect,useLayoutEffect,useState,useRef,useMemo,type ReactNode} from 'react'
import {NavLink,Link,useLocation,useNavigate} from 'react-router-dom'
import {useHub} from '../state'
import {Icon,Mark,Modal,asset} from './UI'
import {search,nav,groups} from './search'

function Finder({close}:{close:()=>void}){
 const {t,loc}=useHub(),navigate=useNavigate()
 const [q,setQ]=useState(''),[group,setGroup]=useState('all'),[active,setActive]=useState(0)
 const input=useRef<HTMLInputElement>(null)
 const results=useMemo(()=>search(q,group),[q,group])
 useEffect(()=>{input.current?.focus()},[])
 useEffect(()=>{document.getElementById('hit-'+active)?.scrollIntoView({block:'nearest'})},[active,results])
 function go(href:string){close();navigate(href,{state:{fromFinder:true}})}
 function update(value:string,scope:string){setQ(value);setGroup(scope);setActive(0);input.current?.focus()}
 return <Modal title={t('البحث في المنصة','Search NAI')} onClose={close}>
   <div className="finder">
    <div className="search"><Icon name="search"/>
     <input ref={input} role="combobox" aria-expanded="true" aria-controls="hits" aria-autocomplete="list"
      aria-label={t('بحث','Search')} aria-activedescendant={results.length?'hit-'+active:undefined}
      value={q} onChange={e=>update(e.target.value,group)}
      placeholder={t('ابحث عن أداة، مسار أو نموذج…','Search tools, tracks, models…')}
      onKeyDown={e=>{
       if(e.nativeEvent.isComposing||!results.length)return
       if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault()
        setActive(i=>(i+(e.key==='ArrowDown'?1:-1)+results.length)%results.length)
       }
       if(e.key==='Enter')go(results[active].href)
      }}/>
     {q&&<button aria-label={t('مسح','Clear')} onClick={()=>update('',group)}>×</button>}
    </div>
    <div className="scopes">{Object.entries(groups).map(([id,name])=>
     <button key={id} aria-pressed={group===id} onClick={e=>{e.currentTarget.scrollIntoView({inline:"nearest",block:"nearest"});update(q,id)}}>{loc(name)}</button>)}</div>
    <small role="status">{!q.trim()&&group==='all'?t('انتقال سريع','Quick navigation'):t('عدد النتائج','Results')+' · '+results.length}</small>
    <div className="command-list" id="hits" role="listbox" aria-label={t('نتائج البحث','Search results')}>
     {results.map(({href,title,resource:r,icon,group},i)=>
      <button key={href} className="command-row" tabIndex={-1} id={'hit-'+i} role="option" aria-selected={active===i}
       onClick={()=>go(href)}>
       {r?<Mark group={r.group} id={r.id} category={r.category} color={r.color}/>:<span className="mark"><Icon name={icon}/></span>}
       <span><b><bdi>{loc(title)}</bdi></b><small>{loc(groups[group])}{r&&' · '+loc(r.desc)}</small></span><Icon name="arrow"/>
      </button>)}
    </div>
    {!results.length&&<div className="no-hits"><p>{t('ما لقينا نتيجة. جرّب كلمة أقصر أو غيّر القسم.','No matches. Try a shorter term or another category.')}</p>
     <button className="button" onClick={()=>update('','all')}>{t('إعادة ضبط البحث','Reset search')}</button></div>}
    <small className="key-guide">{t('↑ ↓ للتنقّل     Enter للفتح     Esc للإغلاق','↑ ↓ Navigate     Enter Open     Esc Close')}</small>
   </div>
 </Modal>
}

export function Shell({children}:{children:ReactNode}){
 const {t,lang,theme,toggleLang,toggleTheme}=useHub(),[open,setOpen]=useState(false),location=useLocation()
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if((e.ctrlKey||e.metaKey)&&(e.code==='KeyK'||e.key.toLowerCase()==='k')){
    e.preventDefault()
    if(!e.repeat&&(open||!document.querySelector('dialog[open]')))setOpen(!open)
   }
  }
  window.addEventListener('keydown',key)
  return()=>window.removeEventListener('keydown',key)
 },[open])
 useEffect(()=>{
  if(!location.state?.fromFinder)return
  const target:Record<string,string>={
   '/radar':'.radar-feature','/roadmaps':'.roadmap-feature','/skills':'.skills-inspector',
   '/prompts':'.prompt-editor-panel','/mcp':'.mcp-studio-detail','/arena':'.arena-selection-bar'
  }
  const selector=target[location.pathname]
  const frame=requestAnimationFrame(()=>{
   if(selector&&location.search)document.querySelector(selector)?.scrollIntoView({block:'start'})
   else window.scrollTo(0,0)
  })
  return()=>cancelAnimationFrame(frame)
 },[location.key])
 useLayoutEffect(()=>{
  setOpen(false)
  document.querySelector('.hub-links .active')?.scrollIntoView({inline:'center',block:'nearest'})
 },[location.pathname,lang])
 useLayoutEffect(()=>{window.scrollTo(0,0)},[location.pathname])
 return <div className="shell landing-shell unified">
  <a className="skip-link" href="#main-content" onClick={e=>{e.preventDefault();document.getElementById('main-content')?.focus()}}>{t('انتقل للمحتوى','Skip to content')}</a>
  <div className="content">
   <header className="topbar">
    <Link className="landing-brand" to="/"><img src={asset('nai-stage-mark.svg')} alt=""/><span><b>NAI</b><small>Najah AI Society</small></span></Link>
    <nav className="hub-links" aria-label={t('التنقّل الرئيسي','Main navigation')}>{nav.map(([to,,ar,en])=>
     <NavLink key={to} end to={to}>{t(ar,en)}</NavLink>)}</nav>
    <button className="hub-search" aria-haspopup="dialog" aria-label={t('ابحث في المنصة','Search NAI')} onClick={()=>setOpen(true)}>
     <Icon name="search"/><span>{t('بحث','Search')}</span><kbd dir="ltr">Ctrl K</kbd>
    </button>
    <button className="button" onClick={toggleLang} aria-label={t('English','العربية')}>{lang==='ar'?'EN':'عربي'}</button>
    <button className="icon-button" aria-label={t('تغيير المظهر','Change theme')} onClick={toggleTheme}>{theme==='dark'?'☀':'☾'}</button>
   </header>
   <main id="main-content" tabIndex={-1}>
    <div className={'route-scene'+(location.pathname==='/'?'':' interior')} key={location.pathname}>{children}</div>
    <footer>Najah AI Society <span>NEURAL ATLAS</span></footer>
   </main>
  </div>
  {open&&<Finder close={()=>setOpen(false)}/>}
 </div>
}
