import Link from "next/link";import ex from "@/data/experiments.json";import pend from "@/data/pending.json";
export function generateStaticParams(){return [{subject:"physics"},{subject:"chemistry"}]}
export default function P({params}:{params:{subject:string}}){const l=ex.filter(e=>e.subject===params.subject);
return <><h1 style={{textTransform:"capitalize"}}>{params.subject} experiments</h1>{l.map(e=><Link key={e.id} className="card" href={`/experiment/${e.id}`}><b>{e.title}</b><br/>{e.aim}</Link>)}{params.subject==="physics"&&<><h2>Not yet added</h2><p className="sans">Named in syllabus summaries (not yet checked against the official PDF). Write-ups are coming:</p><ul>{pend.physics.map(x=><li key={x}>{x}</li>)}</ul></>}</>}
