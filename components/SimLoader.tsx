"use client";
import dynamic from "next/dynamic";
const T=dynamic(()=>import("./TitrationSim"),{ssr:false,loading:()=><p className="sans">Loading 3D lab…</p>});
export default function SimLoader({kind}:{kind:string}){return kind==="titration"?<T/>:null}
