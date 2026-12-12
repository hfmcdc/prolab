"use client";
import {Canvas,useFrame} from "@react-three/fiber";
import {useEffect,useMemo,useRef,useState} from "react";
import * as THREE from "three";

const STEP=0.05; // mL per step (one drop)
const glass={transparent:true,opacity:0.22,side:THREE.DoubleSide,depthWrite:false,color:"#bfe3ee"} as const;
const rad=(y:number)=>0.8-(0.58/1.1)*y; // flask radius at height y

function Drop({trig}:{trig:number}){
 const m=useRef<THREE.Mesh>(null);const y=useRef(-1);
 useEffect(()=>{if(trig>0)y.current=0.85},[trig]);
 useFrame((_,dt)=>{const o=m.current;if(!o)return;if(y.current>-0.5){y.current-=dt*2.5;o.visible=true;o.position.y=y.current}else o.visible=false});
 return <mesh ref={m} visible={false} position={[0,0.85,0]}><sphereGeometry args={[0.04,8,8]}/><meshStandardMaterial color="#6a1b9a"/></mesh>}

function Flame({on}:{on:boolean}){
 const m=useRef<THREE.Mesh>(null);
 useFrame(({clock})=>{if(m.current){m.current.visible=on;m.current.scale.y=0.8+0.3*Math.sin(clock.elapsedTime*14)}});
 return <mesh ref={m} position={[0,-1.35,0]} visible={false}><coneGeometry args={[0.25,0.5,12]}/><meshStandardMaterial color="#ff8a00" emissive="#ff6a00" emissiveIntensity={1.2}/></mesh>}

function Scene({steps,endSteps,rot,zoom,trig,heated}:{steps:number;endSteps:number;rot:number;zoom:number;trig:number;heated:boolean}){
 useFrame(({camera})=>{camera.position.z+=(7/zoom-camera.position.z)*0.1;camera.lookAt(0,1,0)});
 const flask=useMemo(()=>{const p=[[0.001,0],[0.8,0],[0.22,1.1],[0.22,1.6],[0.28,1.65]];return p.map(a=>new THREE.Vector2(a[0],a[1]))},[]);
 const h=0.45;
 const liq=useMemo(()=>[[0.001,0.02],[rad(0.02)-0.02,0.02],[rad(h)-0.02,h],[0.001,h]].map(a=>new THREE.Vector2(a[0],a[1])),[]);
 const excess=steps-endSteps;
 const t=excess>=0?Math.min(1,0.35+excess/12):0;
 const col=new THREE.Color("#dff1f5").lerp(new THREE.Color("#d81b84"),t);
 const added=steps*STEP;const lvl=2.8*(1-added/50);
 return <group rotation={[0,rot,0]}>
  <ambientLight intensity={0.7}/><directionalLight position={[3,5,4]} intensity={1.1}/>
  <mesh position={[0,0.95+1.4,0]}><cylinderGeometry args={[0.18,0.18,2.8,20,1,true]}/><meshStandardMaterial {...glass}/></mesh>
  <mesh position={[0,0.95+lvl/2,0]}><cylinderGeometry args={[0.15,0.15,Math.max(lvl,0.001),20]}/><meshStandardMaterial color="#6a1b9a" transparent opacity={0.85}/></mesh>
  <mesh position={[0,0.9,0]}><boxGeometry args={[0.5,0.1,0.1]}/><meshStandardMaterial color="#e5e7eb"/></mesh>
  <mesh position={[0,0.78,0]}><coneGeometry args={[0.06,0.18,10]} /><meshStandardMaterial {...glass}/></mesh>
  <mesh position={[0,3.85,0]}><cylinderGeometry args={[0.25,0.18,0.12,20]}/><meshStandardMaterial {...glass}/></mesh>
  <mesh position={[0.05,2.4,-0.6]}><boxGeometry args={[0.08,4.2,0.08]}/><meshStandardMaterial color="#64748b"/></mesh>
  <group position={[0,-0.9,0]}>
   <mesh><latheGeometry args={[flask,28]}/><meshStandardMaterial {...glass}/></mesh>
   <mesh><latheGeometry args={[liq,28]}/><meshStandardMaterial color={col} transparent opacity={0.9}/></mesh>
  </group>
  <Flame on={heated}/><Drop trig={trig}/>
  <mesh position={[0,-1.55,0]}><boxGeometry args={[2.2,0.1,1.6]}/><meshStandardMaterial color="#334155"/></mesh>
 </group>}

export default function TitrationSim(){
 const endSteps=useMemo(()=>160+Math.floor(Math.random()*81),[]); // hidden end point: 8.00–12.00 mL
 const [steps,setSteps]=useState(0);const [acid,setAcid]=useState(false);const [heated,setHeated]=useState(false);
 const [rot,setRot]=useState(0.3);const [zoom,setZoom]=useState(1);const [trig,setTrig]=useState(0);
 const [msg,setMsg]=useState("Step 1: add dilute H2SO4 to the flask.");const [shown,setShown]=useState(false);
 const drag=useRef<number|null>(null);
 const added=steps*STEP;const ready=acid&&heated;
 const add=(n:number)=>{if(!ready){setMsg("Add dilute H2SO4 and warm the flask to 60–70 °C before titrating.");return}
  setSteps(s=>Math.min(1000,s+n));setTrig(x=>x+1);setMsg("")};
 const record=()=>{const ex=steps-endSteps;
  if(ex<0){setMsg("No permanent pink yet. Keep adding KMnO4, slowly near the end point.");return}
  if(ex>10){setMsg("Overshot the end point. Reset and repeat, adding drop by drop near the end.");return}
  window.dispatchEvent(new CustomEvent("prolab-reading",{detail:added.toFixed(2)}));
  setMsg("Recorded "+added.toFixed(2)+" mL in the observation table below. Reset to repeat.")};
 const reset=()=>{setSteps(0);setAcid(false);setHeated(false);setMsg("Burette refilled to 0.00 mL. Step 1: add dilute H2SO4.")};
 const trueM=(0.2/(endSteps*STEP)).toFixed(4);
 return <section><h2>Virtual laboratory</h2>
 <div style={{background:"#0b1b2e",height:340,touchAction:"pan-y",cursor:"grab"}}
  onPointerDown={e=>{drag.current=e.clientX}} onPointerUp={()=>{drag.current=null}} onPointerLeave={()=>{drag.current=null}}
  onPointerMove={e=>{if(drag.current!==null){setRot(r=>r+(e.clientX-drag.current!)*0.01);drag.current=e.clientX}}}>
  <Canvas dpr={[1,1.5]} camera={{position:[0,1.2,7],fov:45}}><Scene steps={steps} endSteps={endSteps} rot={rot} zoom={zoom} trig={trig} heated={heated}/></Canvas></div>
 <p className="sans"><b>Burette reading: {added.toFixed(2)} mL</b> (0.00 at the top). Flask: 10.0 mL of 0.05 M oxalic acid. Drag sideways to rotate.</p>
 <p className="sans" style={{color:"#5b6472"}}>Parts: burette with KMnO4 (purple) and stopcock, conical flask with oxalic acid, burner flame, stand.</p>
 <button className={acid?"alt":""} onClick={()=>{setAcid(true);setMsg("Acidified. Step 2: warm the flask.")}} disabled={acid}>1. Add H2SO4</button>
 <button className={heated?"alt":""} onClick={()=>{setHeated(h=>!h);setMsg("")}} disabled={!acid}>{heated?"Stop heating":"2. Warm flask"}</button><br/>
 <button onClick={()=>add(1)}>Add 1 drop (0.05 mL)</button><button onClick={()=>add(10)}>Add 0.5 mL</button><button onClick={()=>add(20)}>Add 1 mL</button><br/>
 <button className="alt" onClick={record}>Record reading</button><button className="alt" onClick={reset}>Reset / refill</button>
 <button className="alt" onClick={()=>setZoom(z=>Math.min(2,z+0.25))}>Zoom +</button><button className="alt" onClick={()=>setZoom(z=>Math.max(0.6,z-0.25))}>Zoom −</button>
 {msg&&<p className="warn">{msg}</p>}
 <p><button className="alt" onClick={()=>setShown(!shown)}>{shown?"Hide":"Reveal"} true value</button>{shown&&<span className="sans"> True end point {(endSteps*STEP).toFixed(2)} mL, KMnO4 molarity {trueM} M. Compare with your table.</span>}</p>
 </section>}
