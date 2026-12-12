"use client";import {useState} from "react";import ex from "@/data/experiments.json";
const all=ex.flatMap(e=>e.viva.map(v=>({...v,t:e.title})));
export default function V(){const [i,setI]=useState(0);const [show,setShow]=useState(false);const q=all[i%all.length];
return <><h1>Viva practice</h1><p className="sans">{q.t}</p><h3>{q.q}</h3>{show&&<p className="warn">{q.a}</p>}
<button onClick={()=>setShow(!show)}>{show?"Hide":"Show"} answer</button><button className="alt" onClick={()=>{setShow(false);setI(Math.floor(Math.random()*all.length))}}>Random question</button>
<p>{all.length} questions in bank (add more in data/experiments.json).</p></>}
