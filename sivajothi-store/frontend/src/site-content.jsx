import { createContext, useContext, useEffect, useState } from 'react'

const Content = createContext({})
export function SiteContentProvider({ children }) {
  const [values,setValues]=useState({})
  useEffect(()=>{let live=true;const load=()=>fetch('/api/content').then(r=>r.ok?r.json():{}).then(x=>{if(live)setValues(x)}).catch(()=>{});load();addEventListener('hashchange',load);return()=>{live=false;removeEventListener('hashchange',load)}},[])
  return <Content.Provider value={values}>{children}</Content.Provider>
}
export const useSiteContent=()=>useContext(Content)
export function contentList(raw,fallback=[]) { if(!raw)return fallback;try{const x=JSON.parse(raw);return Array.isArray(x)?x:fallback}catch{return fallback} }
