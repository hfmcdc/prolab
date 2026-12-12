import ex from "@/data/experiments.json";import Record from "@/components/Record";import SimLoader from "@/components/SimLoader";import {notFound} from "next/navigation";
export function generateStaticParams(){return ex.map(e=>({id:e.id}))}
export default function P({params}:{params:{id:string}}){const e:any=ex.find(x=>x.id===params.id);if(!e)notFound();
const L=({t,a}:{t:string;a:string[]})=><><h2>{t}</h2><ul>{a.map((x,i)=><li key={i}>{x}</li>)}</ul></>;
return <><h1>{e.title}</h1>{e.safety&&<p className="warn"><b>Safety:</b> {e.safety}</p>}{e.source&&<p className="sans" style={{color:"#5b6472",fontSize:13}}>{e.source}</p>}<h2>Aim</h2><p>{e.aim}</p><L t="Apparatus" a={e.apparatus}/><h2>Theory</h2><p>{e.theory}</p><L t="Formulae" a={e.formulae}/><h2>Procedure</h2><ol>{e.procedure.map((x:string,i:number)=><li key={i}>{x}</li>)}</ol>
{e.sim&&<SimLoader kind={e.sim}/>}<Record ex={e}/><L t="Precautions" a={e.precautions}/><L t="Sources of error" a={e.errors}/><h2>Viva</h2>{e.viva.map((v:any,i:number)=><p key={i}><b>{v.q}</b><br/>{v.a}</p>)}</>}
