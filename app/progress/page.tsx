"use client";import {useEffect,useState} from "react";import ex from "@/data/experiments.json";
export default function P(){const [d,setD]=useState<string[]>([]);useEffect(()=>{try{setD(JSON.parse(localStorage.getItem("prolab_done")||"[]"))}catch{}},[]);
return <><h1>My progress</h1><p>Stored only on this device.</p><ul>{ex.map(e=><li key={e.id}>{d.includes(e.id)?"Done":"Not yet"}: {e.title}</li>)}</ul></>}
