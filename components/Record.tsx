"use client";
import {useState,useEffect} from "react";
import {calc,Row} from "@/lib/calc";
export default function Record({ex}:{ex:any}){
 const init:Row={};ex.consts.forEach((c:any)=>init[c.key]=c.def);
 const [c,setC]=useState<Row>(init);const [rows,setRows]=useState<Row[]>([{}]);
 const res=rows.map(r=>calc[ex.calc](r,c));const ok=res.filter((x):x is number=>x!==null);
 const mean=ok.length?ok.reduce((a,b)=>a+b,0)/ok.length:null;
 useEffect(()=>{const f=(e:Event)=>{const v=(e as CustomEvent).detail as string;const k=ex.columns[0].key;
  setRows(prev=>{const i=prev.findIndex(r=>!r[k]);return i>=0?prev.map((r,j)=>j===i?{...r,[k]:v}:r):[...prev,{[k]:v}]})};
  window.addEventListener("prolab-reading",f);return()=>window.removeEventListener("prolab-reading",f)},[ex]);
 useEffect(()=>{if(mean!==null){try{const p=JSON.parse(localStorage.getItem("prolab_done")||"[]");if(!p.includes(ex.id))localStorage.setItem("prolab_done",JSON.stringify([...p,ex.id]))}catch{}}},[mean,ex.id]);
 return <section><h2>Observations (enter your own readings)</h2>
 {ex.consts.map((k:any)=><label key={k.key}>{k.label}<input value={c[k.key]} onChange={e=>setC({...c,[k.key]:e.target.value})} inputMode="decimal"/></label>)}
 <table><thead><tr><th>#</th>{ex.columns.map((k:any)=><th key={k.key}>{k.label}</th>)}<th>Result ({ex.unit})</th></tr></thead><tbody>
 {rows.map((r,i)=><tr key={i}><td>{i+1}</td>{ex.columns.map((k:any)=><td key={k.key}><input inputMode="decimal" value={r[k.key]||""} onChange={e=>setRows(rows.map((x,j)=>j===i?{...x,[k.key]:e.target.value}:x))}/></td>)}<td>{res[i]===null?"—":res[i]!.toFixed(4)}</td></tr>)}</tbody></table>
 <button onClick={()=>setRows([...rows,{}])}>Add row</button><button className="alt" onClick={()=>window.print()}>Print / Save as PDF</button>
 <h3>Mean result: {mean===null?"—":mean.toFixed(4)+" "+ex.unit}</h3>
 <p className="sans" style={{color:"#5b6472"}}>Table starts empty: no sample readings are pre-filled.</p></section>}
