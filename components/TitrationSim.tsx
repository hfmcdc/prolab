"use client";
import {Canvas,useFrame} from "@react-three/fiber";
import {useEffect,useMemo,useRef,useState} from "react";
import * as THREE from "three";

const STEP=0.05; // mL per drop
let claimed=false; // set when a 3D object takes the pointer, so background-drag rotation is skipped
const glass={transparent:true,opacity:0.25,side:THREE.DoubleSide,depthWrite:false,color:"#bfe3ee"} as const;
const rad=(y:number)=>0.95-(0.75/1.1)*y;

function label(text:string,bg="#f8fafc",fg="#0f172a"){const c=document.createElement("canvas");c.width=256;c.height=96;const x=c.getContext("2d")!;
 x.fillStyle=bg;x.fillRect(0,0,256,96);x.fillStyle=fg;x.font="bold 34px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText(text,128,48);return new THREE.CanvasTexture(c)}
function scaleTex(){const c=document.createElement("canvas");c.width=96;c.height=640;const x=c.getContext("2d")!;x.strokeStyle="#111";x.fillStyle="#111";x.font="bold 22px system-ui";x.lineWidth=2;
 for(let i=0;i<=50;i++){const y=6+i/50*628;const L=i%5===0?40:i%1===0?20:0;x.beginPath();x.moveTo(6,y);x.lineTo(6+L,y);x.stroke();if(i%5===0)x.fillText(String(i),52,y+7)}return new THREE.CanvasTexture(c)}

function Pick({pos=[0,0,0],down,up,children}:{pos?:number[];down?:()=>void;up?:()=>void;children:any}){
 const [h,setH]=useState(false);
 return <group position={pos as any} scale={h?1.06:1}
  onPointerOver={(e:any)=>{e.stopPropagation();setH(true);document.body.style.cursor="pointer"}}
  onPointerOut={()=>{setH(false);document.body.style.cursor="auto"}}
  onPointerDown={(e:any)=>{e.stopPropagation();claimed=true;down&&down()}}
  onPointerUp={(e:any)=>{e.stopPropagation();up&&up()}}>{children}</group>}

function Drop({trig}:{trig:number}){
 const m=useRef<THREE.Mesh>(null);const y=useRef(-9);
 useEffect(()=>{if(trig>0)y.current=0.7},[trig]);
 useFrame((_,dt)=>{const o=m.current;if(!o)return;if(y.current>-0.45){y.current-=dt*2.2;o.visible=true;o.position.y=y.current}else o.visible=false});
 return <mesh ref={m} visible={false} position={[0,0.7,0]}><sphereGeometry args={[0.045,8,8]}/><meshStandardMaterial color="#6a1b9a"/></mesh>}

function Bottle({pourTrig,onMid}:{pourTrig:number;onMid:()=>void}){
 const g=useRef<THREE.Group>(null);const st=useRef({t:-1,fired:false});const stream=useRef<THREE.Mesh>(null);
 const lab=useMemo(()=>label("H₂SO₄ dilute","#fde68a"),[]);
 useEffect(()=>{if(pourTrig>0){st.current={t:0,fired:false}}},[pourTrig]);
 useFrame((_,dt)=>{const s=st.current;let k=0;
  if(s.t>=0){s.t+=dt/2.4;if(s.t>=1){s.t=-1}else{k=s.t<0.25?s.t/0.25:s.t>0.75?(1-s.t)/0.25:1;k=k*k*(3-2*k);if(s.t>0.5&&!s.fired){s.fired=true;onMid()}}}
  const o=g.current;if(o){o.position.set(-2+(-0.68+2)*k,-1.15+(1.13+1.15)*k,0.3-0.3*k);o.rotation.z=-1.9*k}
  if(stream.current)stream.current.visible=s.t>0.3&&s.t<0.7});
 return <>
  <group ref={g} position={[-2,-1.15,0.3]}>
   <mesh><cylinderGeometry args={[0.32,0.32,0.9,18]}/><meshStandardMaterial color="#b45309" transparent opacity={0.9}/></mesh>
   <mesh position={[0,0.6,0]}><cylinderGeometry args={[0.12,0.3,0.3,16]}/><meshStandardMaterial color="#b45309" transparent opacity={0.9}/></mesh>
   <mesh position={[0,0.78,0]}><cylinderGeometry args={[0.13,0.13,0.1,12]}/><meshStandardMaterial color="#111827"/></mesh>
   <mesh position={[0,-0.02,0.325]}><planeGeometry args={[0.5,0.36]}/><meshBasicMaterial map={lab}/></mesh>
  </group>
  <mesh ref={stream} visible={false} position={[0.12,0.2,0]}><cylinderGeometry args={[0.02,0.02,1.3,6]}/><meshStandardMaterial color="#fde68a" transparent opacity={0.8}/></mesh></>}

function Scene(p:{steps:number;endSteps:number;rot:number;zoom:number;trig:number;flame:boolean;flow:boolean;pourTrig:number;onMid:()=>void;cockDown:()=>void;burner:()=>void;record:()=>void;bottle:()=>void}){
 useFrame(({camera})=>{camera.position.z+=(8/p.zoom-camera.position.z)*0.1;camera.lookAt(0,1.1,0)});
 const flask=useMemo(()=>[[0.001,0],[0.95,0],[0.2,1.1],[0.2,1.5],[0.26,1.55]].map(a=>new THREE.Vector2(a[0],a[1])),[]);
 const h=0.42;
 const liq=useMemo(()=>[[0.001,0.02],[rad(0.02)-0.02,0.02],[rad(h)-0.02,h],[0.001,h]].map(a=>new THREE.Vector2(a[0],a[1])),[]);
 const scale=useMemo(()=>scaleTex(),[]);const nb=useMemo(()=>label("Record reading","#e0f2fe"),[]);
 const kmn=useMemo(()=>label("KMnO₄ 0.02 M","#f1f5f9"),[]);const ox=useMemo(()=>label("Oxalic acid 10 mL","#f1f5f9"),[]);
 const flame=useRef<THREE.Mesh>(null);const handle=useRef<THREE.Group>(null);
 useFrame(({clock})=>{if(flame.current){flame.current.visible=p.flame;flame.current.scale.y=0.8+0.3*Math.sin(clock.elapsedTime*14)}
  if(handle.current)handle.current.rotation.z+=((p.flow?1.4:0)-handle.current.rotation.z)*0.25});
 const ex=p.steps-p.endSteps;const t=ex>=0?Math.min(1,0.35+ex/12):0;
 const col=new THREE.Color("#dff1f5").lerp(new THREE.Color("#d81b84"),t);
 const added=p.steps*STEP;const lvl=2.6*(1-added/50);
 return <group rotation={[0,p.rot,0]}>
  <ambientLight intensity={0.75}/><directionalLight position={[3,5,5]} intensity={1.2}/><pointLight position={[-3,2,3]} intensity={0.4}/>
  <mesh position={[0,-1.7,0]}><boxGeometry args={[7,0.2,3.2]}/><meshStandardMaterial color="#2a3441"/></mesh>
  <mesh position={[0.55,1.3,-0.35]}><cylinderGeometry args={[0.04,0.04,5.8,10]}/><meshStandardMaterial color="#94a3b8"/></mesh>
  <mesh position={[0.55,-1.57,-0.2]}><boxGeometry args={[1.5,0.06,1.1]}/><meshStandardMaterial color="#475569"/></mesh>
  <mesh position={[0.3,2.5,-0.2]}><boxGeometry args={[0.6,0.08,0.08]}/><meshStandardMaterial color="#94a3b8"/></mesh>
  <mesh position={[0,2.3,0]}><cylinderGeometry args={[0.22,0.22,2.6,22,1,true]}/><meshStandardMaterial {...glass}/></mesh>
  <mesh position={[0,1+lvl/2,0]}><cylinderGeometry args={[0.19,0.19,Math.max(lvl,0.001),22]}/><meshStandardMaterial color="#6a1b9a" transparent opacity={0.88}/></mesh>
  <mesh position={[0,2.3,0.225]}><planeGeometry args={[0.44,2.6]}/><meshBasicMaterial map={scale} transparent/></mesh>
  <mesh position={[0,3.72,0]}><cylinderGeometry args={[0.3,0.22,0.14,20]}/><meshStandardMaterial {...glass}/></mesh>
  <mesh position={[0,0.82,0]} rotation={[Math.PI,0,0]}><coneGeometry args={[0.06,0.22,10]}/><meshStandardMaterial {...glass}/></mesh>
  <mesh position={[-0.55,3.3,0.3]}><planeGeometry args={[0.9,0.34]}/><meshBasicMaterial map={kmn}/></mesh>
  <Pick pos={[0,1,0]} down={p.cockDown}><group ref={handle}><mesh><boxGeometry args={[0.9,0.12,0.12]}/><meshStandardMaterial color="#f97316"/></mesh></group>
   <mesh><cylinderGeometry args={[0.16,0.16,0.18,16]}/><meshStandardMaterial color="#e5e7eb"/></mesh></Pick>
  <mesh visible={p.flow} position={[0,0.15,0]}><cylinderGeometry args={[0.025,0.025,1.2,6]}/><meshStandardMaterial color="#6a1b9a"/></mesh>
  <mesh position={[0,-0.92,0]}><boxGeometry args={[1.5,0.03,1.5]}/><meshStandardMaterial color="#9ca3af"/></mesh>
  <group position={[0,-0.9,0]}>
   <mesh><latheGeometry args={[flask,30]}/><meshStandardMaterial {...glass}/></mesh>
   <mesh><latheGeometry args={[liq,30]}/><meshStandardMaterial color={col} transparent opacity={0.92}/></mesh>
  </group>
  <mesh position={[0,-0.4,1.0]}><planeGeometry args={[0.9,0.34]}/><meshBasicMaterial map={ox}/></mesh>
  <Pick pos={[0,-1.43,0]} down={p.burner}><mesh><cylinderGeometry args={[0.4,0.5,0.35,16]}/><meshStandardMaterial color="#64748b"/></mesh></Pick>
  <mesh ref={flame} position={[0,-1.1,0]} visible={false}><coneGeometry args={[0.22,0.35,12]}/><meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.4}/></mesh>
  <Bottle pourTrig={p.pourTrig} onMid={p.onMid}/>
  <Pick pos={[-2,-1.15,0.3]} down={p.bottle}><mesh visible={false}><boxGeometry args={[0.8,1.2,0.8]}/><meshBasicMaterial/></mesh></Pick>
  <Pick pos={[1.9,-1.56,0.6]} down={p.record}><mesh rotation={[0,-0.3,0]}><boxGeometry args={[1,0.08,0.7]}/><meshStandardMaterial color="#e2e8f0"/></mesh>
   <mesh position={[0,0.05,0]} rotation={[-Math.PI/2,0,-0.3]}><planeGeometry args={[0.9,0.34]}/><meshBasicMaterial map={nb}/></mesh></Pick>
  <Drop trig={p.trig}/>
 </group>}

export default function TitrationSim(){
 const endSteps=useMemo(()=>160+Math.floor(Math.random()*81),[]); // hidden end point 8.00-12.00 mL
 const [steps,setSteps]=useState(0);const [acid,setAcid]=useState(false);const [flame,setFlame]=useState(false);const [temp,setTemp]=useState(28);
 const [rot,setRot]=useState(0);const [zoom,setZoom]=useState(1);const [trig,setTrig]=useState(0);const [pourTrig,setPour]=useState(0);const [flow,setFlow]=useState(false);
 const [msg,setMsg]=useState("Tap the amber bottle to add dilute sulphuric acid to the flask.");const [shown,setShown]=useState(false);const [tips,setTips]=useState(false);
 const drag=useRef<number|null>(null);const hold=useRef<any>(null);const pouring=useRef(false);
 const ready=acid&&temp>=58;const next=!acid?"Tap the amber bottle to add acid.":temp<58?"Tap the burner and wait for about 60–70 °C.":steps>=endSteps?"Permanent pink! Tap the notebook to record. Reset to repeat for concordant readings.":"Tap the orange stopcock for drops, or hold it for a stream. Go drop by drop once the pink starts to linger.";const added=steps*STEP;
 useEffect(()=>{const i=setInterval(()=>setTemp(t=>flame?Math.min(68,t+9):Math.max(28,t-4)),400);return()=>clearInterval(i)},[flame]);
 const cockUp=()=>{const h=hold.current;if(!h)return;clearTimeout(h.t);clearInterval(h.i);hold.current=null;setFlow(false);if(!h.streaming){setSteps(s=>Math.min(1000,s+1));setTrig(x=>x+1)}};
 useEffect(()=>{window.addEventListener("pointerup",cockUp);window.addEventListener("pointercancel",cockUp);return()=>{window.removeEventListener("pointerup",cockUp);window.removeEventListener("pointercancel",cockUp)}},[]);
 const cockDown=()=>{if(!acid){setMsg("The flask has no acid yet. Tap the bottle first.");return}
  if(temp<58){setMsg("Warm the flask to 60–70 °C first (tap the burner). Now "+Math.round(temp)+" °C.");return}
  setMsg("");const h:any={streaming:false};h.t=setTimeout(()=>{h.streaming=true;setFlow(true);h.i=setInterval(()=>setSteps(s=>Math.min(1000,s+1)),50)},350);hold.current=h};
 const bottle=()=>{if(acid||pouring.current){setMsg(acid?"Acid already added.":"");return}pouring.current=true;setPour(x=>x+1);setMsg("Pouring…")};
 const onMid=()=>{setAcid(true);pouring.current=false;setMsg("Acidified. Tap the burner to warm the flask.")};
 const burner=()=>{if(!acid){setMsg("Add the acid first.");return}setFlame(f=>!f);setMsg(flame?"Burner off.":"Burner on. Wait until about 60–70 °C.")};
 const record=()=>{const ex=steps-endSteps;
  if(ex<0){setMsg("No permanent pink yet. Keep adding KMnO4, slowly near the end point.");return}
  if(ex>10){setMsg("Overshot the end point. Reset and repeat, tapping drop by drop near the end.");return}
  window.dispatchEvent(new CustomEvent("prolab-reading",{detail:added.toFixed(2)}));setMsg("Recorded "+added.toFixed(2)+" mL in the table below. Reset to repeat.")};
 const reset=()=>{setSteps(0);setAcid(false);setFlame(false);setTemp(28);setMsg("Burette refilled to 0.00 mL. Tap the bottle to add acid.")};
 return <section><h2>Virtual laboratory</h2>
 <div style={{position:"relative",background:"radial-gradient(#16304f,#071423)",height:460,touchAction:"pan-y",cursor:"grab"}}
  onPointerDown={e=>{if(!claimed)drag.current=e.clientX;claimed=false}} onPointerUp={()=>{drag.current=null}} onPointerLeave={()=>{drag.current=null}}
  onPointerMove={e=>{if(drag.current!==null){setRot(r=>Math.max(-1,Math.min(1,r+(e.clientX-drag.current!)*0.008)));drag.current=e.clientX}}}>
  <Canvas dpr={[1,1.5]} camera={{position:[0,1.4,8],fov:42}}><Scene steps={steps} endSteps={endSteps} rot={rot} zoom={zoom} trig={trig} flame={flame} flow={flow} pourTrig={pourTrig} onMid={onMid} cockDown={cockDown} burner={burner} record={record} bottle={bottle}/></Canvas>
  <div className="sans" style={{position:"absolute",top:8,left:10,color:"#e2e8f0",fontSize:14,pointerEvents:"none"}}><b>Burette {added.toFixed(2)} mL</b><br/>Flask {Math.round(temp)} °C{ready?" ✓":""}</div>
  <div className="sans" onPointerDown={()=>{claimed=true}} style={{position:"absolute",top:8,right:8,maxWidth:230,textAlign:"right"}}>
   <button onClick={()=>setTips(x=>!x)} style={{minHeight:36,padding:"4px 12px"}}>{tips?"Hide tips":"Tips"}</button>
   {tips&&<div style={{background:"rgba(255,255,255,.95)",padding:"8px 10px",marginTop:4,fontSize:13,textAlign:"left"}}><b>Next:</b> {next}<br/><br/>Bottle: acid · Burner: warm · Stopcock: tap = 1 drop, hold = stream · Notebook: record · Drag background: rotate</div>}</div>
  {msg&&<div className="sans" style={{position:"absolute",bottom:8,left:8,right:8,background:"#fff7ed",borderLeft:"4px solid #b45309",padding:"6px 10px",fontSize:14,pointerEvents:"none"}}>{msg}</div>}
 </div>
 <p className="sans" style={{color:"#5b6472",fontSize:14}}>Tap the bottle to add acid · tap the burner to warm · tap the orange stopcock for one drop, hold it for a stream · tap the notebook to record · drag the background to rotate. Flask: 10.0 mL of 0.05 M oxalic acid.</p>
 <button className="alt" onClick={reset}>Reset / refill</button>
 <button className="alt" onClick={()=>setZoom(z=>Math.min(1.8,z+0.2))}>Zoom +</button><button className="alt" onClick={()=>setZoom(z=>Math.max(0.7,z-0.2))}>Zoom −</button>
 <button className="alt" onClick={()=>setShown(!shown)}>{shown?"Hide":"Reveal"} true value</button>
 {shown&&<p className="sans">True end point {(endSteps*STEP).toFixed(2)} mL, KMnO4 molarity {(0.2/(endSteps*STEP)).toFixed(4)} M. Compare with your table.</p>}
 </section>}
