import type {ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {useHub} from '../state'

export function SectionTitle({title,note,children}:{title:string;note:string;children?:ReactNode}){
 const {t}=useHub()
 return <header className="section-title">
  <div><Link to="/">{t('الرئيسية','Home')}</Link><span aria-hidden="true"> / </span>NAI
   <h1>{title}</h1><p>{note}</p>
  </div>
  {children&&<div className="section-actions">{children}</div>}
 </header>
}
