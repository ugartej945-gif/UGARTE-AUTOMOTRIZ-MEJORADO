"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, FormEvent } from "react";

type Car = { id:number; brand:string; name:string; year:number; price:number; image:string; type:string; hp:number; status:"Disponible"|"Vendido"; saga?:string };
const SAGA="Rápidos y Furiosos";
// Fotos de Wikimedia Commons (licencia libre). Se cargan desde Internet.
const wm=(file:string)=>`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1200`;
// Pon tu canción en public/audio/el-bandolero.mp3
const SONG="/audio/el-bandolero.mp3";
// Acceso a la plataforma (usuario sin distinguir mayúsculas; contraseña exacta)
const LOGIN_USER="TOMAS123";
const LOGIN_PASS="TOMAS24";
// ===== Roles: cliente (TOMAS123) y jefe (administrador) =====
type Role = "cliente"|"jefe";
type Model = "deportivo"|"muscle"|"4x4";
const BOSS_USER="JEFE";
const BOSS_PASS="UGARTE2026";
// Número de WhatsApp de la tienda con código de país, ej. "59170000000". Vacío = WhatsApp deja elegir el contacto.
const WHATSAPP="";
const COLORS=[{n:"Rojo",c:"#e50918"},{n:"Naranja",c:"#ff7a00"},{n:"Amarillo",c:"#ffd000"},{n:"Verde",c:"#14b86a"},{n:"Azul",c:"#1f6fff"},{n:"Morado",c:"#8a2be2"},{n:"Rosado",c:"#ff3d9a"},{n:"Plata",c:"#b8bcc4"},{n:"Blanco",c:"#f3f3f5"},{n:"Negro",c:"#17181d"}];
const colorName=(c:string)=>COLORS.find(x=>x.c.toLowerCase()===c.toLowerCase())?.n??"Personalizado";
const MODELS:Record<Model,{body:string;win:string;wr:number;cy:number;hy:number;spoiler?:boolean;rack?:boolean}>={
 deportivo:{body:"M30 158 C30 140 44 134 74 130 L148 122 C176 96 214 78 268 76 L366 76 C408 78 444 100 468 122 L532 130 C562 134 572 146 572 160 L572 166 L30 166 Z",win:"M176 118 C196 98 228 86 266 85 L302 85 L302 118 Z M312 85 L366 85 C392 88 418 102 436 118 L312 118 Z",wr:34,cy:166,hy:142,spoiler:true},
 muscle:{body:"M26 156 L32 134 L120 128 L184 100 L300 94 L384 96 L446 120 L548 124 C568 128 574 142 574 158 L574 166 L26 166 Z",win:"M194 108 L296 102 L296 124 L172 124 Z M308 102 L380 104 L430 124 L308 124 Z",wr:35,cy:166,hy:140},
 "4x4":{body:"M40 148 L52 120 L146 112 L186 68 L430 68 L474 112 L540 120 C562 126 568 140 568 154 L568 172 L40 172 Z",win:"M198 78 L300 78 L300 112 L172 112 Z M312 78 L420 78 L452 112 L312 112 Z",wr:42,cy:172,hy:136,rack:true},
};
const modelOf=(c:Car):Model=>/Pickup|Todoterreno|SUV/.test(c.type)?"4x4":c.type==="Muscle car"?"muscle":"deportivo";
// Ciudad de fondo (se repite y se mueve). Es determinista para que no cambie entre servidor y navegador.
const skyline=(h:number,fill:string,lit:boolean)=>{let x=0,i=0,s="";while(x<600){const w=30+((i*37)%34),bh=Math.round(h*(0.35+(((i*53)%60)/100)));s+=`<rect x="${x}" y="${h-bh}" width="${w}" height="${bh}" fill="${fill}"/>`;if(lit)for(let k=0;k<4;k++){const wx=x+6+((k*11)%(w-12)),wy=h-bh+8+((k*23+i*7)%Math.max(10,bh-16));s+=`<rect x="${wx}" y="${wy}" width="3" height="3" fill="#ffd77a" opacity=".7"/>`;}x+=w+((i*13)%10)+2;i++;}
 return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='600' height='${h}'>${s}</svg>`)}")`;};
const SKY_FAR=skyline(160,"#1a0d16",false);
const SKY_NEAR=skyline(110,"#0b0608",true);
type Sale = { id:number; carId:number; car:string; client:string; phone:string; date:string; method:"Contado"|"Crédito"; price:number; cost:number; downPayment:number; installments:number; paid:number };

const initialCars:Car[] = [
 {id:1,brand:"Lamborghini",name:"Urus",year:2024,price:1450000,image:"https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=1200&q=90",type:"SUV de lujo",hp:650,status:"Disponible"},
 {id:2,brand:"Mercedes-AMG",name:"G 63",year:2024,price:1600000,image:"https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&w=1200&q=90",type:"Todoterreno",hp:577,status:"Disponible"},
 {id:3,brand:"Porsche",name:"Cayenne Turbo GT",year:2024,price:1520000,image:"https://images.unsplash.com/photo-1614200187524-dc4b892acf16?auto=format&fit=crop&w=1200&q=90",type:"SUV de lujo",hp:640,status:"Disponible"},
 {id:4,brand:"Range Rover",name:"Sport SVR",year:2023,price:1380000,image:"https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=90",type:"SUV de lujo",hp:626,status:"Disponible"},
 {id:5,brand:"Toyota",name:"Land Cruiser 300",year:2024,price:1380000,image:"https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=90",type:"Todoterreno",hp:409,status:"Disponible"},
 {id:6,brand:"Jeep",name:"Wrangler Rubicon",year:2024,price:980000,image:"https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=90",type:"Todoterreno",hp:470,status:"Disponible"},
 {id:7,brand:"Ford",name:"F-150 Raptor",year:2024,price:900000,image:"https://images.unsplash.com/photo-1605893477799-b99e3b8b93fe?auto=format&fit=crop&w=1200&q=90",type:"Pickup",hp:450,status:"Disponible"},
 {id:8,brand:"RAM",name:"1500 TRX",year:2023,price:1050000,image:"https://images.unsplash.com/photo-1551830820-330a71b99659?auto=format&fit=crop&w=1200&q=90",type:"Pickup",hp:702,status:"Disponible"},
 // ===== Colección Rápidos y Furiosos =====
 {id:9,brand:"Toyota",name:"Supra MK4",year:1994,price:620000,image:wm("Toyota Supra RZ (JZA80) front.JPG"),type:"Deportivo JDM",hp:320,status:"Disponible",saga:"Brian O'Conner · The Fast and the Furious"},
 {id:10,brand:"Nissan",name:"Skyline GT-R R34",year:1999,price:1100000,image:wm("1999 Nissan Skyline (R34) GT-R IMG 4990.jpg"),type:"Deportivo JDM",hp:280,status:"Disponible",saga:"Brian O'Conner · 2 Fast 2 Furious"},
 {id:11,brand:"Dodge",name:"Charger R/T",year:1970,price:950000,image:wm("1970 Dodge Charger R-T (15861517618).jpg"),type:"Muscle car",hp:375,status:"Disponible",saga:"Dominic Toretto · Toda la saga"},
 {id:12,brand:"Mazda",name:"RX-7 FD",year:1993,price:520000,image:wm("MAZDA RX-7 FD3S.JPG"),type:"Deportivo JDM",hp:255,status:"Disponible",saga:"Dominic Toretto · The Fast and the Furious"},
 {id:13,brand:"Mitsubishi",name:"Eclipse GSX",year:1995,price:280000,image:wm("Eclipse 2nd Gen.JPG"),type:"Deportivo JDM",hp:210,status:"Disponible",saga:"Brian O'Conner · The Fast and the Furious"},
 {id:14,brand:"Mitsubishi",name:"Lancer Evolution IX",year:2006,price:450000,image:wm("EvoIX.jpg"),type:"Deportivo JDM",hp:280,status:"Disponible",saga:"Sean Boswell · Tokyo Drift"},
 {id:15,brand:"Nissan",name:"350Z",year:2003,price:260000,image:wm("Nissan Fairlady Z33 (350Z) Driven by D.K..jpg"),type:"Deportivo JDM",hp:287,status:"Disponible",saga:"D.K. · Tokyo Drift"},
 {id:16,brand:"Mazda",name:"RX-8",year:2004,price:230000,image:wm("Mazda RX8 front 20080226.jpg"),type:"Deportivo JDM",hp:232,status:"Disponible",saga:"Han · Tokyo Drift"},
 {id:17,brand:"Ford",name:"Mustang Fastback",year:1967,price:780000,image:wm("1967 black Ford Mustang Fastback GT front.JPG"),type:"Muscle car",hp:271,status:"Disponible",saga:"Sean Boswell · Tokyo Drift"},
 {id:18,brand:"W Motors",name:"Lykan HyperSport",year:2014,price:23700000,image:wm("Lykan HyperSport.jpg"),type:"Hiperdeportivo",hp:780,status:"Disponible",saga:"Dom y Brian · Furious 7"},
 // ===== Motos con estilo rockero =====
 {id:19,brand:"Harley-Davidson",name:"Iron 883",year:2022,price:118000,image:"https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=90",type:"Motocicleta",hp:50,status:"Disponible"},
 {id:20,brand:"Triumph",name:"Bonneville Bobber",year:2023,price:165000,image:"https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=90",type:"Motocicleta",hp:77,status:"Disponible"},
 {id:21,brand:"Royal Enfield",name:"Continental GT 650",year:2024,price:69000,image:"https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=90",type:"Motocicleta",hp:47,status:"Disponible"},
 {id:22,brand:"Kawasaki",name:"Ninja ZX-6R",year:2024,price:118000,image:"https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=90",type:"Motocicleta",hp:127,status:"Disponible"},
];
const money=(n:number)=>`Bs ${n.toLocaleString("es-BO")}`;
const today=()=>new Date().toISOString().slice(0,10);

function Logo(){return <svg className="logo-svg" viewBox="0 0 100 110" aria-label="Ugarte Automotriz"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6e2a6"/><stop offset="1" stopColor="#b88a2e"/></linearGradient><linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#30333a"/><stop offset="1" stopColor="#08090b"/></linearGradient></defs><path className="logo-fill" d="M50 3 L97 21 L86 84 L50 106 L14 84 L3 21 Z" fill="url(#lf)"/><path className="logo-draw" d="M50 3 L97 21 L86 84 L50 106 L14 84 L3 21 Z" pathLength="1" fill="none" stroke="url(#lg)" strokeWidth="3" strokeLinejoin="round"/><text className="logo-u" x="50" y="75" textAnchor="middle" fontSize="66" fontWeight="900" fill="url(#lg)" style={{fontFamily:"'Barlow Condensed',sans-serif"}}>U</text></svg>}

function AnimCar({model="deportivo",color="#e50918",speed=1,lights=true,neon=false,nitro=false}:{model?:Model;color?:string;speed?:number;lights?:boolean;neon?:boolean;nitro?:boolean}){
 const m=MODELS[model]; const id=useId().replace(/:/g,"");
 const wheel=(cx:number)=><g key={cx}>
  <path d={`M${cx-m.wr-8} ${m.cy} A${m.wr+8} ${m.wr+8} 0 0 1 ${cx+m.wr+8} ${m.cy} Z`} fill="#050506"/>
  <circle cx={cx} cy={m.cy} r={m.wr} fill="#0b0b0e"/>
  <circle cx={cx} cy={m.cy} r={m.wr*.68} fill={`url(#rim${id})`}/>
  <g>{[0,72,144,216,288].map(a=><rect key={a} x={cx-2.5} y={m.cy-m.wr*.64} width={5} height={m.wr*.64} rx={2} fill="#2b2e36" transform={`rotate(${a} ${cx} ${m.cy})`}/>)}<circle cx={cx} cy={m.cy} r={m.wr*.15} fill="#d9dce3"/><animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${m.cy}`} to={`360 ${cx} ${m.cy}`} dur={`${(0.7/speed).toFixed(2)}s`} repeatCount="indefinite"/></g>
 </g>;
 return <svg className="animcar" viewBox="0 0 600 215" role="img" aria-label="Auto animado" style={{overflow:"visible"}}>
  <defs>
   <linearGradient id={`sh${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".38"/><stop offset=".45" stopColor="#fff" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".4"/></linearGradient>
   <radialGradient id={`rim${id}`}><stop offset="0" stopColor="#f1f3f7"/><stop offset="1" stopColor="#7d828d"/></radialGradient>
   <linearGradient id={`bm${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff6b0" stopOpacity=".6"/><stop offset="1" stopColor="#fff6b0" stopOpacity="0"/></linearGradient>
  </defs>
  <g className="bob" style={{animationDuration:`${(0.55/speed).toFixed(2)}s`}}>
   {neon&&<ellipse className="neon" cx="300" cy={m.cy+m.wr+3} rx="270" ry="12" fill={color}/>}
   <ellipse cx="300" cy={m.cy+m.wr+2} rx="255" ry="6" fill="#000" opacity=".55"/>
   {nitro&&<g className="flame" style={{transformOrigin:`34px ${m.hy+12}px`}}><polygon points={`34,${m.hy+6} -80,${m.hy-2} -80,${m.hy+26}`} fill="#3aa0ff"/><polygon points={`34,${m.hy+10} -34,${m.hy+6} -34,${m.hy+18}`} fill="#fff"/></g>}
   {lights&&<polygon className="beam" points={`566,${m.hy} 780,${m.hy-30} 780,${m.hy+46}`} fill={`url(#bm${id})`}/>}
   {m.spoiler&&<path d="M36 130 L34 108 L92 104 L92 112 L52 114 L52 130 Z" fill={color} stroke="#0006"/>}
   {m.rack&&<g><rect x="196" y="60" width="226" height="6" rx="2" fill="#1b1d23"/><rect x="400" y="52" width="18" height="8" rx="2" fill={lights?"#fff7c2":"#777"}/><rect x="372" y="52" width="18" height="8" rx="2" fill={lights?"#fff7c2":"#777"}/></g>}
   <path d={m.body} fill={color}/>
   <path d={m.body} fill={`url(#sh${id})`}/>
   <path d={m.win} fill="#0a0d14" opacity=".94"/>
   <path d={`M305 ${model==="4x4"?80:90} L305 ${m.cy-14}`} stroke="#0007" strokeWidth="2" fill="none"/>
   <rect x="318" y={m.hy-34} width="22" height="4" rx="2" fill="#0008"/>
   <path d={`M538 ${m.hy-6} L568 ${m.hy} L560 ${m.hy+8} L534 ${m.hy+2} Z`} fill={lights?"#fff7c2":"#98a0ab"}/>
   <rect x="30" y={m.hy-4} width="14" height="9" rx="2" fill="#ff1a2c"/>
   {wheel(128)}{wheel(480)}
  </g>
 </svg>;
}

function Scene({speed=1,className="",children}:{speed?:number;className?:string;children?:React.ReactNode}){
 return <div className={`scene ${className}`} style={{"--rs":`${(1.1/speed).toFixed(2)}s`,"--cs":`${(70/speed).toFixed(1)}s`} as CSSProperties}>
  <div className="stars"/><div className="city far" style={{backgroundImage:SKY_FAR}}/><div className="city near" style={{backgroundImage:SKY_NEAR}}/><div className="road"/>{children}
 </div>;
}

function HeroCar(){
 const [i,setI]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setI(x=>(x+1)%COLORS.length),4500);return()=>clearInterval(t)},[]);
 const models:Model[]=["deportivo","muscle","4x4"];
 return <div className="hero-road"><div className="hero-car"><AnimCar model={models[i%3]} color={COLORS[i].c} speed={1.6}/></div></div>;
}

function SupraPaintPreview({color,className=""}:{color:string;className?:string}){
 return <div className={`supra-paint-preview ${className}`} style={{"--paint-color":color} as CSSProperties}>
  <img src="/cars/supra-base.png" alt="Toyota Supra MK4 realista"/>
  <span className="supra-paint-layer" aria-hidden="true"/>
 </div>;
}

function Intro({role,user,pass,setUser,setPass,err,onLogin,onEnter,launching}:{role:Role|null;user:string;pass:string;setUser:(s:string)=>void;setPass:(s:string)=>void;err:string;onLogin:(e:FormEvent)=>void;onEnter:(music:boolean)=>void;launching:boolean}){
 const [ci,setCi]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setCi(i=>(i+1)%COLORS.length),2600);return()=>clearInterval(t)},[]);
 return <div className={launching?"ug-intro launching":"ug-intro"}>
  <Scene speed={launching?4:1}>
   <div className="speedlines">{Array.from({length:9},(_,i)=><i key={i} style={{top:`${6+i*9}%`,animationDelay:`${i*.23}s`}}/>)}</div>
   <div className="intro-main">
    <Logo/>
    <h1 className="intro-title">{"UGARTE".split("").map((l,i)=><span key={i} style={{animationDelay:`${1.1+i*.09}s`}}>{l}</span>)}</h1>
    <p className="intro-sub">AUTOMOTRIZ</p>
    <div className="intro-panel" key={role?"w":"l"} style={{animationDelay:role?".15s":"2.2s"}}>
     {!role?<form onSubmit={onLogin}><p className="eyebrow">ACCESO A LA PLATAFORMA</p><input autoFocus autoComplete="username" value={user} onChange={e=>setUser(e.target.value)} placeholder="Usuario"/><input type="password" autoComplete="current-password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Contraseña"/>{err&&<p className="login-err">{err}</p>}<button className="redbtn enter" type="submit">Ingresar →</button></form>
     :<div className="intro-welcome"><p className="eyebrow">BIENVENIDO, {role==="jefe"?"JEFE":"CLIENTE"}</p><button className="redbtn enter" onClick={()=>onEnter(true)}>▶ Entrar con música</button><button className="skip" onClick={()=>onEnter(false)}>Entrar sin música</button><small>🔊 Sube el volumen · “El Bandolero”</small></div>}
    </div>
   </div>
   <div className="intro-car real-intro-car"><SupraPaintPreview color={COLORS[ci].c}/></div>
  </Scene>
  <div className="flash"/>
 </div>;
}

function Configurator({cars,colors,setColor,selId,setSelId,role,onAct}:{cars:Car[];colors:Record<number,string>;setColor:(id:number,c:string)=>void;selId:number;setSelId:(n:number)=>void;role:Role;onAct:(c:Car)=>void}){
 const car=cars.find(c=>c.id===selId)??cars[0];
 const color=colors[car.id]??COLORS[0].c;
 const [fast,setFast]=useState(false); const [lights,setLights]=useState(true); const [neon,setNeon]=useState(true);
 return <section className="page-section cfg">
  <div className="section-head"><div><p className="eyebrow">TU AUTO, TU ESTILO</p><h2>Personaliza tu auto</h2><p className="muted">La vista de pintura real está preparada para el Toyota Supra MK4. El cambio afecta la carrocería, no el fondo, los vidrios ni las llantas.</p></div></div>
  <div className="cfg-grid">
   <div className="cfg-real-photo">
    <div className="cfg-tag"><p>{car.brand} · {car.year}</p><h3>{car.name}</h3><b>{money(car.price)}</b></div>
    {car.id===9?<SupraPaintPreview color={color} className="cfg-supra-preview"/>:<img className="cfg-main-image" src={car.image} alt={`${car.brand} ${car.name}`} referrerPolicy="no-referrer"/>}
    <span className="cfg-note">{car.id===9?"El color se aplica solo a la pintura: vidrios, llantas y luces conservan su aspecto.":"Este modelo conserva su fotografía original; la vista interactiva de pintura está preparada para el Supra MK4."}</span>
   </div>
   <div className="panel cfg-panel">
    <label>Vehículo<select value={car.id} onChange={e=>setSelId(Number(e.target.value))}>{cars.map(c=><option key={c.id} value={c.id}>{c.brand} {c.name}</option>)}</select></label>
    <p className="cfg-label">Color · <b>{colorName(color)}</b></p>
    <div className={`swatches ${car.id!==9?"swatches-disabled":""}`}>{COLORS.map(x=><button key={x.c} type="button" title={x.n} aria-label={x.n} disabled={car.id!==9} className={x.c.toLowerCase()===color.toLowerCase()?"sw on":"sw"} style={{background:x.c}} onClick={()=>setColor(car.id,x.c)}/>)}<label className="sw custom" title="Color personalizado"><input type="color" disabled={car.id!==9} value={color} onChange={e=>setColor(car.id,e.target.value)}/></label></div>{car.id!==9&&<p className="paint-warning">Selecciona Toyota Supra MK4 para probar el cambio real de pintura. No aplicamos filtros al fondo de las demás fotografías.</p>}
    <div className="toggles"><button type="button" className={lights?"on":""} onClick={()=>setLights(v=>!v)}>💡 Luces</button><button type="button" className={neon?"on":""} onClick={()=>setNeon(v=>!v)}>✨ Neón</button><button type="button" className={fast?"on":""} onClick={()=>setFast(v=>!v)}>🔥 Nitro</button></div>
    <div className="cfg-info"><div><small>Año</small><b>{car.year}</b></div><div><small>Potencia</small><b>{car.hp} HP</b></div><div><small>Tipo</small><b>{car.type}</b></div><div><small>Estado</small><b>{car.status}</b></div></div>
    {car.saga&&<p className="movie">🎬 {car.saga}</p>}
    <button className="redbtn full" disabled={car.status!=="Disponible"} onClick={()=>onAct(car)}>{role==="jefe"?"Registrar venta →":"Cotizar por WhatsApp ↗"}</button>

   </div>
  </div>
 </section>;
}


function RacingGame(){
 const [running,setRunning]=useState(false); const [lane,setLane]=useState(1); const [traffic,setTraffic]=useState<{id:number;lane:number;y:number;kind:"car"|"bike"}[]>([]);
 const [score,setScore]=useState(0); const [crashed,setCrashed]=useState(false); const laneRef=useRef(1); const trafficRef=useRef<{id:number;lane:number;y:number;kind:"car"|"bike"}[]>([]); const scoreRef=useRef(0);
 function move(dir:number){const next=Math.max(0,Math.min(2,laneRef.current+dir));laneRef.current=next;setLane(next);}
 function start(){laneRef.current=1;trafficRef.current=[];scoreRef.current=0;setLane(1);setTraffic([]);setScore(0);setCrashed(false);setRunning(true);}
 useEffect(()=>{if(!running)return;const onKey=(e:KeyboardEvent)=>{if(["ArrowLeft","a","A"].includes(e.key)){e.preventDefault();move(-1);}if(["ArrowRight","d","D"].includes(e.key)){e.preventDefault();move(1);}};window.addEventListener("keydown",onKey);
 const timer=window.setInterval(()=>{let next=trafficRef.current.map(o=>({...o,y:o.y+7})).filter(o=>o.y<110);if(Math.random()<.045)next.push({id:Date.now()+Math.random(),lane:Math.floor(Math.random()*3),y:-18,kind:Math.random()<.42?"bike":"car"});trafficRef.current=next;setTraffic(next);scoreRef.current+=1;setScore(Math.floor(scoreRef.current/3));if(next.some(o=>o.lane===laneRef.current&&o.y>72&&o.y<96)){setRunning(false);setCrashed(true);}},90);
 return()=>{window.clearInterval(timer);window.removeEventListener("keydown",onKey);};},[running]);
 return <section className="page-section game-page"><div className="section-head"><div><p className="eyebrow">UGARTE RACING CLUB</p><h2>La pista es tuya<span className="red-dot">.</span></h2><p className="muted">Una carrerita arcade para competir contra el tráfico. Esquiva autos y motos, y consigue la mejor puntuación.</p></div><div className="game-score"><small>PUNTUACIÓN</small><b>{score.toString().padStart(4,"0")}</b></div></div>
 <div className="game-layout"><div className="arcade-shell"><div className="arcade-top"><span>● LIVE RACE</span><span>3 CARRILES · MODO MIXTO</span></div><div className="race-track"><div className="lane-lines"/><div className="race-glow"/>{traffic.map(o=><div key={o.id} className={`traffic ${o.kind}`} style={{left:`${16+o.lane*34}%`,top:`${o.y}%`}}>{o.kind==="bike"?"🏍️":"🚘"}</div>)}<div className="player-racer" style={{left:`${16+lane*34}%`}}>🏎️</div><div className="track-label">UGARTE GP</div>{!running&&<div className="game-overlay"><div className="game-overlay-card"><span className="game-flag">🏁</span><h3>{crashed?"¡Choque!":"¿Listo para correr?"}</h3><p>{crashed?`Puntuación final: ${score}`:"Muévete entre los tres carriles y evita el tráfico."}</p><button className="redbtn" onClick={start}>{crashed?"Volver a correr":"Iniciar carrera"} →</button></div></div>}</div><div className="arcade-bottom"><span>PC: ← → o A / D</span><span>MÓVIL: usa los controles</span></div></div>
 <div className="game-controls"><div className="control-copy"><p className="eyebrow">CONTROLES</p><h3>Domina la carretera</h3><p>Muévete a izquierda o derecha para esquivar los vehículos. Cada segundo suma puntos.</p></div><div className="steering"><button aria-label="Mover a la izquierda" onClick={()=>move(-1)}>←</button><button aria-label="Mover a la derecha" onClick={()=>move(1)}>→</button></div><div className="game-tip">⚡ Consejo: anticipa los cambios de carril y no te quedes quieto.</div></div></div></section>;
}

function Brand(){return <div className="brandmark"><div className="crest">U</div><div><strong>UGARTE</strong><span>AUTOMOTRIZ</span></div></div>}

export default function Home(){
 const [page,setPage]=useState<"inicio"|"catalogo"|"personalizar"|"pista"|"admin">("inicio");
 const [cars,setCars]=useState<Car[]>(initialCars);
 const [sales,setSales]=useState<Sale[]>([]);
 const [showSale,setShowSale]=useState<Car|null>(null);
 const [detail,setDetail]=useState<Car|null>(null);
 const [catalogMode,setCatalogMode]=useState<"autos"|"motos">("autos");
 const [ratings,setRatings]=useState<{id:number;name:string;stars:number;comment:string;date:string}[]>([]);
 const [ratingName,setRatingName]=useState("");
 const [ratingStars,setRatingStars]=useState(5);
 const [ratingComment,setRatingComment]=useState("");
 const [filter,setFilter]=useState("Todos");
 const [client,setClient]=useState(""); const [phone,setPhone]=useState(""); const [method,setMethod]=useState<"Contado"|"Crédito">("Contado");
 const [down,setDown]=useState(""); const [installments,setInstallments]=useState("12"); const [cost,setCost]=useState("");
 const [search,setSearch]=useState("");
 const [role,setRole]=useState<Role|null>(null);
 const authed=role!==null;
 const [user,setUser]=useState(""); const [pass,setPass]=useState(""); const [loginErr,setLoginErr]=useState("");
 const [colors,setColors]=useState<Record<number,string>>({});
 const [selId,setSelId]=useState(9);
 const [launching,setLaunching]=useState(false);
 function login(e:FormEvent){e.preventDefault();const u=user.trim().toUpperCase();const r:Role|null=(u===LOGIN_USER&&pass===LOGIN_PASS)?"cliente":(u===BOSS_USER&&pass===BOSS_PASS)?"jefe":null;if(r){setRole(r);setLoginErr("");setPass("");try{sessionStorage.setItem("ugarte-role",r)}catch{}}else{setLoginErr("Usuario o contraseña incorrectos");}}
 function logout(){try{sessionStorage.removeItem("ugarte-role")}catch{}audioRef.current?.pause();setPlaying(false);setEntered(false);setLaunching(false);setRole(null);setUser("");setPass("");setPage("inicio");}
 useEffect(()=>{try{const r=sessionStorage.getItem("ugarte-role");if(r==="cliente"||r==="jefe")setRole(r);}catch{}},[]);
 const [entered,setEntered]=useState(false);
 const [playing,setPlaying]=useState(false);
 const [audioOk,setAudioOk]=useState(true);
 const [loaded,setLoaded]=useState(false);
 const audioRef=useRef<HTMLAudioElement>(null);
 useEffect(()=>{
  try{
   const s=localStorage.getItem("ugarte-sales-v1");if(s)setSales(JSON.parse(s));
   const k=localStorage.getItem("ugarte-colors-v1");if(k)setColors(JSON.parse(k));
   const c=localStorage.getItem("ugarte-cars-v1");
   if(c){
    const saved:Car[]=JSON.parse(c);const byId=new Map(saved.map(x=>[x.id,x]));
    const merged=initialCars.map(i=>({...i,status:byId.get(i.id)?.status??i.status,price:byId.get(i.id)?.price??i.price}));
    const extra=saved.filter(x=>!initialCars.some(i=>i.id===x.id));
    setCars([...merged,...extra]);
   }
   const savedRatings=localStorage.getItem("ugarte-ratings-v1");if(savedRatings)setRatings(JSON.parse(savedRatings));
  }catch{}
  setLoaded(true);
 },[]);
 useEffect(()=>{if(loaded)localStorage.setItem("ugarte-sales-v1",JSON.stringify(sales));},[sales,loaded]);
 useEffect(()=>{if(loaded)localStorage.setItem("ugarte-cars-v1",JSON.stringify(cars));},[cars,loaded]);
 useEffect(()=>{if(loaded)localStorage.setItem("ugarte-colors-v1",JSON.stringify(colors));},[colors,loaded]);
 useEffect(()=>{if(loaded)localStorage.setItem("ugarte-ratings-v1",JSON.stringify(ratings));},[ratings,loaded]);
 useEffect(()=>{document.body.style.overflow=entered&&authed?"":"hidden";},[entered,authed]);
 function enter(withMusic:boolean){if(launching)return;const a=audioRef.current;if(withMusic&&a){a.volume=0.8;a.currentTime=0;a.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));}setLaunching(true);setTimeout(()=>{setEntered(true);setLaunching(false);window.scrollTo(0,0);},1100);}
 function toggleMusic(){const a=audioRef.current;if(!a)return;if(a.paused){a.play().then(()=>setPlaying(true)).catch(()=>{});}else{a.pause();setPlaying(false);}}
 const sagaCars=cars.filter(c=>c.saga);
 const filtered=cars.filter(c=>(catalogMode==="motos"?c.type==="Motocicleta":c.type!=="Motocicleta")&&(filter==="Todos"||(filter===SAGA?!!c.saga:c.type===filter))&&(`${c.brand} ${c.name}`.toLowerCase().includes(search.toLowerCase())));
 const sold=sales.length, revenue=sales.reduce((a,s)=>a+s.paid,0), profit=sales.reduce((a,s)=>a+(s.price-s.cost),0), receivable=sales.reduce((a,s)=>a+(s.method==="Crédito"?Math.max(0,s.price-s.paid):0),0);
 const cash=sales.filter(s=>s.method==="Contado").length, credit=sold-cash;
 function registerSale(e:FormEvent){e.preventDefault();if(!showSale||!client.trim())return;const price=showSale.price,costValue=Number(cost)||0;const initial=method==="Contado"?price:Math.min(price,Math.max(0,Number(down)||0));const sale:Sale={id:Date.now(),carId:showSale.id,car:`${showSale.brand} ${showSale.name}`,client,phone,date:today(),method,price,cost:costValue,downPayment:initial,installments:method==="Crédito"?Math.max(1,Number(installments)||1):0,paid:initial};setSales(prev=>[sale,...prev]);setCars(prev=>prev.map(c=>c.id===showSale.id?{...c,status:"Vendido"}:c));setShowSale(null);setClient("");setPhone("");setCost("");setDown("");}
 function addPayment(s:Sale){const amount=Number(prompt(`¿Cuánto pagó ${s.client}? (Bs)`));if(!amount||amount<=0)return;setSales(prev=>prev.map(x=>x.id===s.id?{...x,paid:Math.min(x.price,x.paid+amount)}:x));}
 function setColor(id:number,c:string){setColors(p=>({...p,[id]:c}));}
 function submitRating(e:FormEvent){e.preventDefault();if(!ratingName.trim())return;setRatings(p=>[{id:Date.now(),name:ratingName.trim(),stars:ratingStars,comment:ratingComment.trim(),date:today()},...p]);setRatingName("");setRatingComment("");setRatingStars(5);}
 function quote(c:Car){const col=colors[c.id]?colorName(colors[c.id]):"a definir";window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hola Ugarte Automotriz, me interesa el ${c.brand} ${c.name} ${c.year} (${money(c.price)}) en color ${col}.`)}`,"_blank");}
 function act(c:Car){if(c.status!=="Disponible")return;if(role==="jefe")setShowSale(c);else quote(c);}
 function openCfg(c:Car){setSelId(c.id);setPage("personalizar");window.scrollTo(0,0);}
 function editPrice(c:Car){const v=Number(prompt(`Nuevo precio de ${c.brand} ${c.name} (Bs)`,String(c.price)));if(!v||v<=0)return;setCars(p=>p.map(x=>x.id===c.id?{...x,price:v}:x));}
 const cardOf=(c:Car)=><CarCard key={c.id} car={c} color={colors[c.id]} onColor={()=>openCfg(c)} onDetails={()=>setDetail(c)} actLabel={role==="jefe"?"Registrar venta →":"Cotizar ↗"} onAct={()=>act(c)}/>;
 return <main><style jsx global>{styles}</style>
  <audio ref={audioRef} src={SONG} loop preload="auto" onError={()=>setAudioOk(false)} onEnded={()=>setPlaying(false)}/>
  {!(authed&&entered)&&<Intro role={role} user={user} pass={pass} setUser={setUser} setPass={setPass} err={loginErr} onLogin={login} onEnter={enter} launching={launching}/>}
  {authed&&entered&&<div className="whitein"/>}
  {entered&&audioOk&&<button className={playing?"music on":"music"} onClick={toggleMusic} aria-label={playing?"Pausar música":"Reproducir música"}>{playing?<><i/><i/><i/><i/></>:"♪"}<span>{playing?"Pausar":"Música"}</span></button>}
  {entered&&<div className="nirvana-mini" aria-label="Reproductor de Come As You Are de Nirvana"><iframe title="Nirvana - Come As You Are" src="https://open.spotify.com/embed/track/4P5KoWXOxwuobLmHXLMobV?utm_source=generator&theme=0" width="260" height="80" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/></div>}
  <header className="topbar"><a className="brandlink" onClick={()=>setPage("inicio")}><Brand/></a><nav><button className={page==="inicio"?"active":""} onClick={()=>setPage("inicio")}>Inicio</button><button className={page==="catalogo"?"active":""} onClick={()=>setPage("catalogo")}>Catálogo</button><button className={page==="personalizar"?"active":""} onClick={()=>setPage("personalizar")}>🎨 Personalizar</button><button className={page==="pista"?"active":""} onClick={()=>setPage("pista")}>🏁 Pista</button>{role==="jefe"&&<button className={page==="admin"?"active":""} onClick={()=>setPage("admin")}>Administración</button>}</nav><span className={role==="jefe"?"role boss":"role"}>{role==="jefe"?"👑 Jefe":"👤 Cliente"}</span><button className="logout" onClick={logout}>Salir</button></header>
  {page==="inicio"&&<><section className="hero"><div className="hero-copy"><p className="eyebrow">EXPERIENCIA · POTENCIA · CONFIANZA</p><h1>Tu próximo auto.<br/><em>Nuestra pasión.</em></h1><p className="lead">Vehículos seleccionados para quienes saben lo que quieren. Descubre una nueva forma de conducir.</p><button className="redbtn" onClick={()=>setPage("catalogo")}>Explorar catálogo <span>→</span></button><div className="hero-stats"><div><b>{cars.length}</b><small>Modelos en catálogo</small></div><div><b>2 ruedas</b><small>Garage rockero</small></div><div><b>100%</b><small>Atención personalizada</small></div></div></div><div className="hero-photo"/><div className="hero-real-vehicle"><SupraPaintPreview color="#e50918"/></div><div className="hero-watermark">UG</div></section><section className="intro"><div><p className="eyebrow">ARCIENEGA UGARTE</p><h2>Elegancia que se siente.<br/><em>Potencia que se vive.</em></h2></div><p>Encuentra autos deportivos, todoterrenos, pickups y motocicletas con personalidad. Nuestro equipo te acompaña durante todo el proceso de compra.</p></section><section className="featured"><div className="section-head"><div><p className="eyebrow">SELECCIÓN EXCLUSIVA</p><h2>Destacados del catálogo</h2></div><button className="textbtn" onClick={()=>setPage("catalogo")}>Ver todos los vehículos →</button></div><div className="car-grid">{cars.slice(0,3).map(cardOf)}</div></section><section className="featured saga"><div className="section-head"><div><p className="eyebrow">LA FAMILIA · LA CARRERA · LA LEYENDA</p><h2>Garage Rápidos y Furiosos</h2><p className="muted">Los autos que marcaron la saga, ahora en nuestro catálogo.</p></div><button className="textbtn" onClick={()=>{setCatalogMode("autos");setFilter(SAGA);setPage("catalogo")}}>Ver toda la colección →</button></div><div className="car-grid">{sagaCars.slice(0,6).map(cardOf)}</div></section><section className="featured rock-garage"><div className="section-head"><div><p className="eyebrow">RUIDO · ACTITUD · LIBERTAD</p><h2>Garage Rockero · Motos</h2><p className="muted">Motos con personalidad, estilo clásico y espíritu rebelde.</p></div><button className="textbtn" onClick={()=>{setSearch("");setCatalogMode("motos");setFilter("Todos");setPage("catalogo")}}>Ver todas las motos →</button></div><div className="car-grid">{cars.filter(c=>c.type==="Motocicleta").map(cardOf)}</div></section></>}
  {page==="catalogo"&&<section className="page-section"><div className="section-head"><div><p className="eyebrow">ENCUENTRA EL TUYO</p><h2>Catálogo Ugarte Automotriz</h2><p className="muted">Selecciona un vehículo para consultar toda su información.</p></div><span className="stock-pill">{cars.filter(c=>c.status==="Disponible").length} disponibles</span></div><div className="catalog-tabs"><button className={catalogMode==="autos"?"selected":""} onClick={()=>{setCatalogMode("autos");setFilter("Todos");setSearch("")}}>🚘 AUTOS ({cars.filter(c=>c.type!=="Motocicleta").length})</button><button className={catalogMode==="motos"?"selected":""} onClick={()=>{setCatalogMode("motos");setFilter("Todos");setSearch("")}}>🏍️ MOTOS ({cars.filter(c=>c.type==="Motocicleta").length})</button></div><div className="filters"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar marca o modelo..."/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>Todos</option>{catalogMode==="autos"?<><option>SUV de lujo</option><option>Todoterreno</option><option>Pickup</option><option value={SAGA}>🏁 Rápidos y Furiosos</option></>:<option>Motocicleta</option>}</select></div><div className="car-grid">{filtered.map(c=><CarCard key={c.id} car={c} color={colors[c.id]} onColor={()=>openCfg(c)} actLabel={role==="jefe"?"Registrar venta →":"Cotizar ↗"} onAct={()=>act(c)} onDetails={()=>setDetail(c)}/>)}</div>{filtered.length===0&&<p className="empty">No encontramos vehículos con esa búsqueda.</p>}</section>}
  {page==="personalizar"&&role&&<Configurator cars={cars} colors={colors} setColor={setColor} selId={selId} setSelId={setSelId} role={role} onAct={act}/>}
  {page==="pista"&&<RacingGame/>}
  {entered&&<aside className="nirvana-mini" aria-label="Reproductor de Nirvana"><div className="nirvana-label">🎸 TU ESPACIO ROCK</div><iframe title="Nirvana - Come As You Are" src="https://open.spotify.com/embed/track/4P5KoWXOxwuobLmHXLMobV?utm_source=generator&theme=0" width="100%" height="80" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"/></aside>}
  {page==="admin"&&role==="jefe"&&<section className="page-section admin-page"><div className="section-head"><div><p className="eyebrow">CONTROL DEL NEGOCIO</p><h2>Administración y ventas</h2><p className="muted">Registra operaciones y revisa el movimiento de tu concesionaria.</p></div><span className="private-pill">● Panel administrativo</span></div><div className="kpis"><Kpi label="Autos vendidos" value={String(sold)} note="Ventas registradas"/><Kpi label="Ingresos recibidos" value={money(revenue)} note="Contado + cuotas cobradas"/><Kpi label="Ganancia estimada" value={money(profit)} note="Venta menos costo registrado"/><Kpi label="Saldo por cobrar" value={money(receivable)} note="Créditos pendientes"/></div><div className="admin-columns"><div className="panel"><div className="panel-title"><h3>Últimas ventas</h3><span>{sales.length} registros</span></div>{sales.length===0?<div className="empty">Aún no hay ventas registradas. Entra al catálogo y selecciona “Registrar venta”.</div>:<div className="table-wrap"><table><thead><tr><th>Cliente</th><th>Vehículo</th><th>Fecha</th><th>Pago</th><th>Recibido</th><th>Saldo</th><th></th></tr></thead><tbody>{sales.map(s=><tr key={s.id}><td><b>{s.client}</b><small>{s.phone}</small></td><td>{s.car}</td><td>{s.date}</td><td><span className={s.method==="Crédito"?"credit-tag":"cash-tag"}>{s.method}</span></td><td>{money(s.paid)}</td><td>{money(Math.max(0,s.price-s.paid))}</td><td>{s.method==="Crédito"&&s.paid<s.price&&<button className="mini-btn" onClick={()=>addPayment(s)}>+ Pago</button>}</td></tr>)}</tbody></table></div>}</div><div className="panel summary-panel"><h3>Resumen de pagos</h3><div className="payment-row"><span>Contado</span><b>{cash}</b></div><div className="bar"><i style={{width:sold?`${cash/sold*100}%`:"0%"}}/></div><div className="payment-row"><span>Crédito</span><b>{credit}</b></div><div className="bar blue"><i style={{width:sold?`${credit/sold*100}%`:"0%"}}/></div><p className="hint">El ingreso se calcula con el dinero efectivamente recibido. La ganancia es estimada según el costo que registres al vender.</p></div></div><div className="panel inventory"><div className="panel-title"><h3>Inventario de vehículos</h3><span>{cars.length} vehículos</span></div><div className="inventory-list">{cars.map(c=><div key={c.id}><span>{c.brand} {c.name}</span><span><button className="mini-btn" onClick={()=>editPrice(c)}>{money(c.price)} ✎</button> <span className={c.status==="Disponible"?"stock-pill":"sold-pill"}>{c.status}</span></span></div>)}</div></div></section>}
  {(page==="inicio"||page==="catalogo")&&<section className="rating-section"><div className="section-head"><div><p className="eyebrow">TU OPINIÓN CUENTA</p><h2>Califica tu experiencia</h2><p className="muted">Deja tu puntuación de 1 a 5 estrellas y un comentario.</p></div><span className="stock-pill">{ratings.length} opiniones</span></div><div className="rating-layout"><form className="panel rating-form" onSubmit={submitRating}><label>Tu nombre<input required value={ratingName} onChange={e=>setRatingName(e.target.value)} placeholder="Nombre del cliente" maxLength={60}/></label><div className="star-picker"><span>Tu calificación</span><div>{[1,2,3,4,5].map(n=><button type="button" key={n} aria-label={`${n} estrellas`} className={n<=ratingStars?"star active":"star"} onClick={()=>setRatingStars(n)}>★</button>)}</div><small>{ratingStars} de 5 estrellas</small></div><label>Comentario (opcional)<textarea value={ratingComment} onChange={e=>setRatingComment(e.target.value)} placeholder="Cuéntanos cómo fue tu experiencia..." rows={3} maxLength={300}/></label><button className="redbtn full" type="submit">Enviar calificación</button></form><div className="rating-list">{ratings.length===0?<div className="panel empty">Todavía no hay calificaciones. ¡Sé el primero en opinar!</div>:ratings.slice(0,5).map(r=><article className="rating-item" key={r.id}><div><b>{r.name}</b><span className="rating-stars">{"★".repeat(r.stars)}{"☆".repeat(5-r.stars)}</span></div><p>{r.comment||"Sin comentario."}</p><small>{r.date}</small></article>)}</div></div><p className="hint">Las opiniones se guardan en este navegador. Para compartirlas entre dispositivos se necesita una base de datos.</p></section>}
  <footer><Brand/><p>© {new Date().getFullYear()} ARCIENEGA UGARTE · AUTOMOTRIZ</p><span>SUCRE · BOLIVIA</span></footer>
  {detail&&<div className="modal-backdrop" onClick={()=>setDetail(null)}><section className="detail-modal" onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setDetail(null)}>×</button><img src={detail.image} alt={`${detail.brand} ${detail.name}`} referrerPolicy="no-referrer"/><div className="detail-copy"><p className="eyebrow">FICHA DEL VEHÍCULO</p><h2>{detail.brand} {detail.name}</h2><p className="modal-price">{money(detail.price)}</p><div className="detail-specs"><div><small>Año</small><b>{detail.year}</b></div><div><small>Categoría</small><b>{detail.type}</b></div><div><small>Potencia referencial</small><b>{detail.hp} HP</b></div><div><small>Disponibilidad</small><b>{detail.status}</b></div><div><small>Marca</small><b>{detail.brand}</b></div><div><small>Modelo</small><b>{detail.name}</b></div></div>{detail.saga&&<p className="movie">🏁 {detail.saga}</p>}<p className="detail-description">{detail.type==="Motocicleta"?"Motocicleta seleccionada para quienes buscan personalidad, diseño y una experiencia de conducción propia.":"Vehículo seleccionado por su diseño, rendimiento y presencia. Consulta disponibilidad, equipamiento y condiciones de compra con nuestro equipo."} Los datos de potencia y precio son referenciales.</p><div className="detail-actions"><button className="redbtn" onClick={()=>{setDetail(null);act(detail)}}>{role==="jefe"?"Registrar venta":"Consultar este vehículo"} →</button><button className="colbtn" onClick={()=>{setDetail(null);openCfg(detail)}}>🎨 Personalizar</button></div></div></section></div>}
  {showSale&&<div className="modal-backdrop" onClick={()=>setShowSale(null)}><form className="sale-modal" onSubmit={registerSale} onClick={e=>e.stopPropagation()}><button type="button" className="close" onClick={()=>setShowSale(null)}>×</button><p className="eyebrow">REGISTRAR OPERACIÓN</p><h2>{showSale.brand} {showSale.name}</h2><p className="modal-price">{money(showSale.price)}</p><label>Nombre del cliente<input required value={client} onChange={e=>setClient(e.target.value)} placeholder="Nombre completo"/></label><label>Teléfono<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Número de contacto"/></label><label>Forma de pago<select value={method} onChange={e=>setMethod(e.target.value as "Contado"|"Crédito")}><option>Contado</option><option>Crédito</option></select></label>{method==="Crédito"&&<><label>Cuota inicial (Bs)<input type="number" min="0" max={showSale.price} value={down} onChange={e=>setDown(e.target.value)} placeholder="Ej. 300000"/></label><label>Número de cuotas<input type="number" min="1" value={installments} onChange={e=>setInstallments(e.target.value)}/></label></>}<label>Costo de adquisición (Bs)<input required type="number" min="0" value={cost} onChange={e=>setCost(e.target.value)} placeholder="Obligatorio para calcular ganancia"/></label><button className="redbtn full" type="submit">Guardar venta</button><p className="hint">Los datos se guardan en este navegador. Haz copias de seguridad y conecta una base de datos para uso en varios equipos.</p></form></div>}
 </main>
}
function CarCard({car,color,onColor,actLabel,onAct,onDetails}:{car:Car;color?:string;onColor:()=>void;actLabel:string;onAct:()=>void;onDetails?:()=>void}){return <article className="car-card"><div className="car-image"><img src={car.image} alt={`${car.brand} ${car.name}`} loading="lazy" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.style.opacity="0"}}/><button type="button" className="image-detail-trigger" aria-label={`Ver detalles de ${car.brand} ${car.name}`} onClick={onDetails??onColor}/><span className={car.status==="Disponible"?"status":"status sold-status"}>{car.status}</span>{car.saga&&<span className="saga-tag">🏁 {SAGA}</span>}</div><div className="car-info"><p>{car.brand} · {car.year}</p><h3>{car.name}</h3>{car.saga&&<p className="movie">🎬 {car.saga}</p>}<div className="car-meta"><span>{car.type}</span><span>{car.hp} HP</span>{color&&<span title={colorName(color)}><i className="dot" style={{background:color}}/> {colorName(color)}</span>}</div><div className="car-bottom"><b>{money(car.price)}</b><div className="acts"><button className="colbtn" onClick={onDetails??onColor}>Ver detalles</button><button disabled={car.status!=="Disponible"} onClick={onAct}>{car.status==="Disponible"?actLabel:"No disponible"}</button></div></div></div></article>}
function Kpi({label,value,note}:{label:string;value:string;note:string}){return <div className="kpi"><span>{label}</span><strong>{value}</strong><small>{note}</small></div>}

const styles=`
.image-detail-trigger{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;cursor:pointer;z-index:1}.car-image .status,.car-image .saga-tag{z-index:2;pointer-events:none}.catalog-tabs{display:flex;gap:12px;margin:22px 0}.catalog-tabs button{border:1px solid var(--line);background:#101217;color:#c8cbd1;padding:14px 24px;border-radius:8px;font-weight:800;letter-spacing:.08em;cursor:pointer}.catalog-tabs button.selected{background:#e50918;color:#fff;border-color:#e50918;box-shadow:0 8px 25px #e5091833}.rating-section{padding:65px clamp(18px,5vw,76px);background:#0c0e12;color:#fff}.rating-layout{display:grid;grid-template-columns:minmax(260px,.8fr) 1.2fr;gap:24px}.rating-form{display:grid;gap:16px}.rating-form label{display:grid;gap:7px;color:#c6c8ce;font-size:13px}.rating-form input,.rating-form textarea{width:100%;background:#08090c;color:#fff;border:1px solid #30343d;border-radius:7px;padding:12px;font:inherit}.star-picker{display:grid;gap:6px;color:#c6c8ce;font-size:13px}.star-picker>div{display:flex;gap:5px}.star{background:transparent;border:0;color:#555;font-size:30px;cursor:pointer;padding:0 3px}.star.active,.rating-stars{color:#f5bd36}.star-picker small,.rating-item small{color:#8e929b}.rating-list{display:grid;gap:12px;align-content:start}.rating-item{padding:17px;border:1px solid #292d35;border-radius:9px;background:#12151b}.rating-item>div{display:flex;justify-content:space-between;gap:12px}.rating-item p{color:#c2c5cc;margin:10px 0}.detail-modal{position:relative;background:#11141a;color:#fff;width:min(900px,94vw);max-height:90vh;overflow:auto;border:1px solid #343943;border-radius:14px;display:grid;grid-template-columns:1fr 1fr;box-shadow:0 25px 90px #000b}.detail-modal>img{width:100%;height:100%;min-height:380px;object-fit:cover;background:#090a0d}.detail-copy{padding:30px}.detail-copy h2{font-size:32px;margin:6px 0}.detail-specs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:20px 0}.detail-specs div{padding:12px;background:#1b1f27;border-radius:7px;display:grid;gap:5px}.detail-specs small{color:#969ba6}.detail-specs b{font-size:14px}.detail-description{color:#c3c7ce;line-height:1.6}.detail-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}.detail-modal .close{position:absolute;z-index:2;right:12px;top:12px;background:#000b;color:#fff;border:0;border-radius:50%;font-size:26px;width:38px;height:38px;cursor:pointer}
@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
:root{--bg:#090a0d;--panel:#121419;--line:#292d35;--muted:#a1a5af;--red:#e50918;--white:#f6f6f7}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--white);font-family:'DM Sans',sans-serif}button,input,select{font:inherit}button{cursor:pointer}main{min-height:100vh;background:radial-gradient(ellipse at 80% 0%,#281014 0,transparent 32%),var(--bg)}.topbar{height:82px;padding:0 5.5%;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #272a31;background:#08090bea;position:sticky;top:0;z-index:20;backdrop-filter:blur(16px)}.brandlink{cursor:pointer}.brandmark{display:flex;align-items:center;gap:11px}.crest{width:43px;height:47px;display:grid;place-items:center;border:2px solid #d5b66d;color:#f2d38a;font:900 28px 'Barlow Condensed';clip-path:polygon(50% 0,100% 18%,88% 78%,50% 100%,12% 78%,0 18%);background:linear-gradient(145deg,#30333a,#08090b)}.brandmark strong{display:block;font:900 29px 'Barlow Condensed';letter-spacing:3px;line-height:.9}.brandmark span{display:block;color:#d8b66c;font-size:10px;letter-spacing:4px;margin-top:5px}.topbar nav{display:flex;gap:7px;min-width:0;overflow-x:auto;scrollbar-width:none}.topbar nav::-webkit-scrollbar{display:none}.topbar nav button,.outline{border:0;white-space:nowrap;background:transparent;color:#b8bbc3;padding:12px 18px;border-radius:6px;font-weight:700}.topbar nav button.active,.topbar nav button:hover{background:#b50916;color:white}.outline{border:1px solid #555b65;color:white}.hero{min-height:620px;position:relative;display:flex;align-items:center;padding:80px 8%;overflow:hidden;background:linear-gradient(90deg,#08090b 0%,rgba(8,9,11,.96) 28%,rgba(8,9,11,.72) 68%,rgba(8,9,11,.35))}.hero:after{content:'';position:absolute;inset:auto 0 0;height:2px;background:linear-gradient(90deg,transparent,var(--red),transparent)}.hero-copy{position:relative;z-index:2;max-width:570px}.eyebrow{color:#e1bb70;letter-spacing:3px;font-size:11px;font-weight:700}.hero h1,.intro h2,.section-head h2{font:900 clamp(44px,6vw,76px)/.98 'Barlow Condensed';text-transform:uppercase;margin:20px 0}.hero h1 em,.intro h2 em{color:var(--red);font-style:normal}.lead{color:#c3c5ca;line-height:1.8;max-width:460px}.redbtn{border:0;background:linear-gradient(110deg,#f01423,#a9000d);color:white;padding:15px 23px;border-radius:5px;font-weight:800;margin-top:22px;box-shadow:0 8px 30px #d00a1e38}.redbtn span{margin-left:20px}.hero-stats{display:flex;gap:38px;margin-top:54px}.hero-stats b{display:block;font:800 30px 'Barlow Condensed'}.hero-stats small{color:#aaa;font-size:11px}.hero-watermark{position:absolute;right:7%;bottom:4%;font:900 300px 'Barlow Condensed';color:#ffffff09}.intro,.featured,.page-section{padding:75px 8%}.intro{display:flex;align-items:center;justify-content:space-between;gap:50px;border-bottom:1px solid var(--line)}.intro h2{font-size:48px}.intro>p{max-width:440px;color:var(--muted);line-height:1.9}.section-head{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:32px}.section-head h2{font-size:46px;margin:8px 0}.muted{color:var(--muted);font-size:14px}.textbtn{background:none;border:0;color:#f16b72;font-weight:700}.car-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}.car-card{background:linear-gradient(145deg,#171a20,#0e1014);border:1px solid #30343c;border-radius:10px;overflow:hidden;transition:.25s}.car-card:hover{transform:translateY(-5px);border-color:#b91c2b}.car-image{height:220px;position:relative;background:#17191d}.car-image img{width:100%;height:100%;object-fit:cover;display:block}.status{position:absolute;top:13px;left:13px;background:#0c9c60;color:white;padding:6px 10px;border-radius:3px;font-size:10px;font-weight:800;text-transform:uppercase}.sold-status{background:#777}.car-info{padding:19px}.car-info>p{color:#aaa;font-size:11px;letter-spacing:1px;margin:0}.car-info h3{font:700 25px 'Barlow Condensed';margin:6px 0 12px}.car-meta{display:flex;gap:15px;color:#a7aab2;font-size:11px;padding-bottom:16px;border-bottom:1px solid #292d35}.car-bottom{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:15px}.car-bottom b{color:#f14a54;font-size:17px}.car-bottom button,.mini-btn{background:#a80d19;border:0;color:white;padding:9px 12px;border-radius:4px;font-size:11px;font-weight:700}.car-bottom button:disabled{background:#444;cursor:not-allowed}.filters{display:flex;gap:12px;margin-bottom:25px}.filters input,.filters select,.sale-modal input,.sale-modal select{background:#11141a;color:white;border:1px solid #353a44;border-radius:5px;padding:13px}.filters input{flex:1}.stock-pill,.private-pill{background:#103b2c;color:#66dda9;border:1px solid #176b4c;border-radius:30px;padding:8px 14px;font-size:12px;font-weight:700}.private-pill{background:#301116;color:#ff8a91;border-color:#77212a}.admin-page{min-height:75vh}.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:15px;margin-bottom:22px}.kpi,.panel{background:linear-gradient(145deg,#171a20,#101217);border:1px solid var(--line);border-radius:8px;padding:20px}.kpi span,.kpi small{display:block;color:#a9adb7;font-size:12px}.kpi strong{display:block;font:800 clamp(21px,2.3vw,31px) 'Barlow Condensed';margin:9px 0;color:white}.kpi small{font-size:10px}.admin-columns{display:grid;grid-template-columns:1.8fr 1fr;gap:18px}.panel-title{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}.panel h3{font:700 23px 'Barlow Condensed';margin:0}.panel-title span{color:#999;font-size:11px}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;min-width:680px;text-align:left;font-size:11px}th{color:#a4a8b1;font-weight:600}td,th{padding:13px 10px;border-bottom:1px solid #292d35}td{color:#e1e2e5}td small{display:block;color:#888;margin-top:4px}.credit-tag,.cash-tag{font-size:10px;padding:4px 7px;border-radius:3px;background:#382b14;color:#ffc45e}.cash-tag{background:#103b2c;color:#66dda9}.empty{color:#9da2ac;padding:35px 10px;text-align:center;font-size:13px;line-height:1.7}.payment-row{display:flex;justify-content:space-between;margin:25px 0 9px;font-size:13px}.payment-row span{color:#bbb}.bar{height:8px;background:#292d35;border-radius:8px;overflow:hidden}.bar i{display:block;height:100%;background:#e21a29;border-radius:8px}.bar.blue i{background:#438eea}.hint{color:#9297a2;font-size:10px;line-height:1.7;margin-top:25px}.inventory{margin-top:18px}.inventory-list>div{display:flex;justify-content:space-between;padding:12px 2px;border-bottom:1px solid #292d35;font-size:12px}.sold-pill{color:#ff8a91;background:#38131a;border:1px solid #66202b;border-radius:30px;padding:5px 10px;font-size:10px}footer{padding:30px 8%;border-top:1px solid #292d35;display:flex;align-items:center;justify-content:space-between;color:#8d929c;font-size:10px;letter-spacing:1px}footer .brandmark{transform:scale(.8);transform-origin:left center}.modal-backdrop{position:fixed;inset:0;background:#000c;z-index:50;display:grid;place-items:center;padding:20px}.sale-modal{position:relative;width:min(500px,100%);max-height:90vh;overflow:auto;background:#14171d;border:1px solid #414650;border-radius:10px;padding:30px}.sale-modal h2{font:800 32px 'Barlow Condensed';margin:5px 0}.modal-price{color:#f14a54;font-weight:800;margin:0 0 18px}.sale-modal label{display:grid;gap:7px;color:#c6c8ce;font-size:12px;margin:13px 0}.sale-modal input,.sale-modal select{width:100%}.close{position:absolute;right:17px;top:12px;background:none;border:0;color:white;font-size:27px}.full{width:100%}
.splash{position:fixed;inset:0;z-index:100;display:grid;place-items:center;text-align:center;padding:24px;background:linear-gradient(180deg,#050506e6,#050506f5),url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=80') center/cover}.splash-glow{position:absolute;width:520px;height:520px;border-radius:50%;background:radial-gradient(circle,#e509182e,transparent 65%);animation:pulse 3s ease-in-out infinite}.splash-box{position:relative;display:grid;justify-items:center;gap:14px;animation:rise .9s ease both}.crest.big{width:86px;height:94px;font-size:56px}.splash h1{font:900 clamp(46px,9vw,84px)/.9 'Barlow Condensed';letter-spacing:6px;margin:6px 0 0}.splash h1 span{display:block;color:#d8b66c;font-size:.28em;letter-spacing:.55em;margin-top:10px}.splash .eyebrow{margin:22px 0 4px}.enter{font-size:16px;padding:17px 34px;margin:0;animation:glow 1.8s ease-in-out infinite}.login{width:min(340px,100%)}.login input{width:100%;background:#0d0f14e6;color:#fff;border:1px solid #3a3f4a;border-radius:6px;padding:14px;font-size:15px}.login input:focus{outline:none;border-color:#e50918}.login .enter{width:100%;margin-top:6px}.login-err{color:#ff8a91;font-size:13px;margin:0}.skip{background:none;border:0;color:#9da2ac;text-decoration:underline;font-size:13px}.splash small{color:#7c818c;margin-top:8px}
.nirvana-mini{position:fixed;right:18px;bottom:74px;z-index:59;width:260px;height:80px;overflow:hidden;border:1px solid #b50916;border-radius:10px;background:#08090b;box-shadow:0 8px 28px #0009}.nirvana-mini iframe{display:block;border:0;border-radius:10px}.rock-garage{border-top:1px solid #30252a;background:radial-gradient(ellipse at 80% 0%,#29101866,transparent 55%),#0b0b0e}.rock-garage .eyebrow{color:#e2b96b}
.music{position:fixed;right:20px;bottom:20px;z-index:60;display:flex;align-items:center;gap:9px;background:#0b0c10ee;color:#fff;border:1px solid #b50916;border-radius:40px;padding:11px 16px;font-weight:700;font-size:12px;backdrop-filter:blur(10px)}.music i{width:3px;height:14px;background:#f14a54;border-radius:2px;animation:eq 0.9s ease-in-out infinite}.music i:nth-child(2){animation-delay:.2s}.music i:nth-child(3){animation-delay:.4s}.music i:nth-child(4){animation-delay:.1s}
.saga-tag{position:absolute;top:13px;right:13px;background:#000a;border:1px solid #d5b66d;color:#f2d38a;padding:5px 9px;border-radius:3px;font-size:9px;font-weight:800;letter-spacing:.5px;text-transform:uppercase}.car-info>p.movie{color:#d8b66c;letter-spacing:0;font-size:11px;margin:-4px 0 12px}.featured.saga{border-top:1px solid var(--line);background:linear-gradient(180deg,#0d0709,transparent)}
@keyframes eq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1.2)}}@keyframes pulse{0%,100%{transform:scale(1);opacity:.7}50%{transform:scale(1.15);opacity:1}}@keyframes rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}@keyframes glow{0%,100%{box-shadow:0 8px 30px #d00a1e38}50%{box-shadow:0 8px 46px #ff1a2c99}}


/* Vista fotográfica recortada: solo se colorea la máscara de pintura de la carrocería. */
.supra-paint-preview{position:relative;width:100%;height:100%;min-height:220px;isolation:isolate;display:grid;place-items:center;--paint-color:#e50918}
.supra-paint-preview>img{position:relative;z-index:1;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 22px 24px #000b)}
.supra-paint-layer{position:absolute;z-index:2;inset:0;background:var(--paint-color);mix-blend-mode:color;mask-image:url('/cars/supra-paint-mask.png');-webkit-mask-image:url('/cars/supra-paint-mask.png');mask-repeat:no-repeat;-webkit-mask-repeat:no-repeat;mask-position:center;-webkit-mask-position:center;mask-size:contain;-webkit-mask-size:contain;pointer-events:none}
.real-intro-car .supra-paint-preview{width:100%;height:100%}
.hero-real-vehicle .supra-paint-preview{width:100%;height:100%}
.cfg-supra-preview{position:absolute;inset:0;padding:55px 18px 24px}
.cfg-supra-preview>img{object-fit:contain}
.paint-warning{margin:0;color:#e6c77f;font-size:11px;line-height:1.55;padding:10px 12px;background:#d2a84a12;border:1px solid #d2a84a35;border-radius:7px}
.swatches-disabled .sw{opacity:.35;cursor:not-allowed}

/* Real vehicle photography, compact Nirvana player and responsive arcade racing game */
.real-intro-car{position:absolute;left:auto;margin-left:0;z-index:3;right:1%;bottom:1%;width:min(76vw,1120px);height:48%;display:flex;align-items:center;justify-content:center;animation:driveIn 1.2s .2s both}
.real-intro-car img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 25px 28px #000b)}
.hero-real-vehicle{position:absolute;right:1%;bottom:5%;width:min(60%,900px);height:65%;z-index:2;pointer-events:none}
.hero-real-vehicle img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 28px 25px #000c)}
.cfg-real-photo{height:480px;position:relative;overflow:hidden;border-radius:12px;border:1px solid var(--line);background:radial-gradient(ellipse at 50% 60%,#333943,#111318 66%,#090a0d)}
.cfg-main-image{width:100%;height:100%;object-fit:contain;padding:55px 18px 24px;transition:filter .35s ease,transform .4s ease;filter:drop-shadow(0 24px 22px #000b)}
.cfg-real-photo .cfg-tag{z-index:3;text-shadow:0 2px 10px #000}
.cfg-real-photo .cfg-note{position:absolute;bottom:12px;right:14px;color:#d0d1d5;background:#08090bcc;padding:7px 10px;border-radius:5px;z-index:3}
.nirvana-mini{position:fixed;left:16px;bottom:14px;width:232px;z-index:35;padding:7px 9px 5px;border:1px solid #383d47;border-radius:11px;background:#090b10ed;box-shadow:0 12px 35px #0009;backdrop-filter:blur(12px)}
.nirvana-label{font-size:9px;letter-spacing:2px;font-weight:900;color:#d8b66c;margin:0 0 4px 3px}.nirvana-mini iframe{display:block;height:80px;border:0;border-radius:7px}
.game-page{min-height:calc(100vh - 82px)}.game-score{min-width:130px;padding:13px 18px;border:1px solid #48323a;border-radius:10px;background:linear-gradient(145deg,#241016,#111319);text-align:center}.game-score small{display:block;color:#c4a2a6;font-size:9px;letter-spacing:2px}.game-score b{font:900 35px 'Barlow Condensed';color:#ff4755;letter-spacing:3px}
.game-layout{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(230px,.7fr);gap:20px;align-items:stretch}.arcade-shell{background:#0c0e13;border:1px solid #343945;border-radius:13px;padding:12px;box-shadow:0 20px 50px #0008}.arcade-top,.arcade-bottom{display:flex;justify-content:space-between;color:#a7abb5;font-size:10px;letter-spacing:1.5px;font-weight:800;padding:7px 5px}.arcade-top span:first-child{color:#ff5360}.race-track{height:510px;max-width:560px;margin:auto;position:relative;overflow:hidden;border-left:5px solid #5d626b;border-right:5px solid #5d626b;background:linear-gradient(90deg,#22262d 0 8%,#30343b 8% 92%,#22262d 92%);isolation:isolate}.race-track:before,.race-track:after{content:"";position:absolute;top:-100%;height:300%;width:3px;background:repeating-linear-gradient(to bottom,#e5e5e5 0 32px,transparent 32px 62px);opacity:.5;animation:roadDash .7s linear infinite}.race-track:before{left:33.33%}.race-track:after{left:66.66%}.lane-lines{position:absolute;inset:0;background:linear-gradient(90deg,transparent 0 7%,#fff1 7% 8%,transparent 8% 92%,#fff1 92% 93%,transparent 93%);pointer-events:none}.race-glow{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0,#e5091820,transparent 58%);pointer-events:none}.player-racer,.traffic{position:absolute;z-index:3;transform:translateX(-50%);font-size:43px;filter:drop-shadow(0 5px 5px #000);transition:left .12s}.player-racer{top:80%;font-size:49px}.traffic{font-size:39px}.traffic.bike{font-size:35px}.track-label{position:absolute;top:13px;left:12px;color:#ffffff38;font:900 12px 'Barlow Condensed';letter-spacing:3px}.game-overlay{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:#080a10b8;backdrop-filter:blur(3px)}.game-overlay-card{width:min(85%,330px);text-align:center;padding:28px 22px;border:1px solid #55515a;border-radius:13px;background:#11141bea;box-shadow:0 15px 45px #0009}.game-flag{font-size:40px}.game-overlay-card h3{font:900 30px 'Barlow Condensed';margin:8px 0}.game-overlay-card p{color:#b5b8c0;font-size:13px;line-height:1.5}.game-controls{padding:24px;border:1px solid var(--line);border-radius:13px;background:linear-gradient(155deg,#171a21,#0e1015);display:flex;flex-direction:column;justify-content:space-between;gap:20px}.control-copy h3{font:800 31px 'Barlow Condensed';margin:3px 0 8px}.control-copy p:not(.eyebrow){font-size:13px;color:#aeb2bb;line-height:1.7}.steering{display:flex;gap:13px}.steering button{flex:1;height:76px;border-radius:12px;border:1px solid #555b66;background:linear-gradient(145deg,#30343d,#171a20);color:white;font-size:38px;box-shadow:0 6px 0 #08090c}.steering button:active{transform:translateY(4px);box-shadow:0 2px 0 #08090c}.game-tip{font-size:12px;color:#e2c47e;line-height:1.5;padding:12px;border-radius:8px;background:#d2a84a12}
@keyframes roadDash{to{transform:translateY(62px)}}

@media(max-width:900px){.topbar{padding:0 4%;}.topbar nav button{padding:10px 9px;font-size:12px}.outline{display:none}.car-grid{grid-template-columns:repeat(2,1fr)}.kpis{grid-template-columns:repeat(2,1fr)}.admin-columns{grid-template-columns:1fr}.hero{padding:65px 7%;min-height:570px}.intro,.page-section,.featured{padding:55px 6%}}@media(max-width:600px){.nirvana-mini{left:8px;bottom:8px;width:174px;padding:5px}.nirvana-mini iframe{width:100%;height:74px}.music{right:10px;bottom:10px}.game-score{min-width:95px;padding:9px}.race-track{height:440px}.arcade-top,.arcade-bottom{font-size:8px}.cfg-real-photo{height:290px}.cfg-main-image{padding:58px 8px 20px}.hero-real-vehicle{bottom:4%;height:34%}.real-intro-car{bottom:1%;height:25%}.topbar{height:auto;min-height:75px;flex-wrap:wrap;padding:12px 5%;gap:12px}.topbar nav{width:100%;justify-content:space-between}.brandmark strong{font-size:23px}.hero{min-height:570px;background-position:58% center}.hero-stats{gap:18px}.hero-stats b{font-size:24px}.intro,.section-head{display:block}.intro>p{margin-top:20px}.car-grid{grid-template-columns:1fr}.car-image{height:230px}.kpis{grid-template-columns:1fr 1fr}.kpi{padding:14px}.kpi strong{font-size:22px}.filters{flex-direction:column}.section-head h2{font-size:38px}footer{flex-wrap:wrap;gap:12px}.page-section{padding:42px 5%}}
/* ===== Escena animada, intro, configurador ===== */
.scene{position:relative;overflow:hidden;background:linear-gradient(180deg,#05060a 0%,#160a12 62%,#2c0c14 100%)}
.stars{position:absolute;inset:0 0 45% 0;background-image:radial-gradient(1px 1px at 20% 30%,#fff9,transparent),radial-gradient(1px 1px at 60% 20%,#fff7,transparent),radial-gradient(1.5px 1.5px at 80% 45%,#fff8,transparent),radial-gradient(1px 1px at 40% 60%,#fff6,transparent),radial-gradient(1px 1px at 92% 18%,#fff8,transparent),radial-gradient(1px 1px at 8% 50%,#fff6,transparent)}
.city{position:absolute;left:0;right:0;background-repeat:repeat-x;background-size:600px auto;animation:cityMove var(--cs) linear infinite}
.city.far{bottom:22%;height:160px;opacity:.6;animation-duration:calc(var(--cs) * 1.7)}
.city.near{bottom:21%;height:110px;background-position-y:bottom}
.road{position:absolute;left:0;right:0;bottom:0;height:22%;background:linear-gradient(#12131a,#06070a);border-top:2px solid #2d303a}
.road:before{content:"";position:absolute;left:0;right:0;top:48%;height:5px;background:linear-gradient(90deg,#f1c85a 0 60px,transparent 60px 190px) repeat-x;background-size:190px 100%;animation:roadMove var(--rs) linear infinite}
.road:after{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,transparent,#e50918aa,transparent)}
.animcar{width:100%;height:auto;display:block}
.bob{animation:bob .55s ease-in-out infinite alternate}
.beam{animation:flick 2.4s ease-in-out infinite}
.neon{filter:blur(9px);animation:neonp 1.6s ease-in-out infinite alternate}
.flame{animation:flame .08s linear infinite alternate}
.logo-svg{height:clamp(70px,13vh,120px);width:auto;filter:drop-shadow(0 0 16px #e5091877);animation:logoPulse 2.6s ease-in-out 1.6s infinite}
.logo-fill{opacity:0;animation:fadeIn .8s .9s forwards}
.logo-draw{stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.3s .2s ease forwards}
.logo-u{opacity:0;transform-origin:50px 60px;animation:popIn .7s 1s cubic-bezier(.2,1.6,.4,1) forwards}
.ug-intro{position:fixed;inset:0;z-index:100}
.ug-intro .scene{position:absolute;inset:0}
.intro-main{position:absolute;inset:0 0 31% 0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px 16px;z-index:3}
.intro-title{font:900 clamp(44px,9vh,84px)/.95 'Barlow Condensed',sans-serif;letter-spacing:.14em;margin:6px 0 0;display:flex;justify-content:center;padding-left:.14em}
.intro-title span{display:inline-block;opacity:0;transform:translateY(40px) scale(.7);animation:letterIn .6s cubic-bezier(.2,1.4,.4,1) forwards;background:linear-gradient(#fff,#cfd2d9);-webkit-background-clip:text;background-clip:text;color:transparent}
.intro-sub{color:#d8b66c;font-weight:700;font-size:clamp(10px,1.7vh,14px);margin:6px 0 0;opacity:0;animation:subIn 1.4s 1.9s ease forwards}
.intro-panel{width:min(340px,100%);margin-top:clamp(10px,2.4vh,22px);opacity:0;animation:fadeUp .8s forwards}
.intro-panel form,.intro-welcome{display:grid;gap:10px;justify-items:center}
.intro-panel .eyebrow{margin:0 0 2px}
.intro-panel input{width:100%;background:#0b0d12e8;color:#fff;border:1px solid #3a3f4a;border-radius:6px;padding:13px;font-size:15px}
.intro-panel input:focus{outline:none;border-color:#e50918;box-shadow:0 0 0 3px #e5091833}
.intro-panel .enter{width:100%;margin:2px 0 0}
.intro-welcome small{color:#8d929c}
.intro-car{position:absolute;left:50%;bottom:6%;width:min(480px,80vw);margin-left:calc(min(480px,80vw) / -2);z-index:2;animation:driveIn 2.4s cubic-bezier(.15,.75,.25,1) both}
.speedlines i{position:absolute;left:-30%;width:30%;height:2px;background:linear-gradient(90deg,transparent,#ffffff66);animation:sl 1.7s linear infinite;opacity:.7}
.flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:9}
.launching .flash{animation:flash 1.1s forwards}
.launching .intro-main{animation:fadeOut .5s forwards}
.launching .intro-car{animation:launch 1.1s cubic-bezier(.55,0,1,.7) forwards}
.launching .speedlines i{animation-duration:.45s}
.whitein{position:fixed;inset:0;background:#fff;z-index:99;pointer-events:none;animation:whiteOut 1s ease forwards}
.hero-road{position:absolute;left:0;right:0;bottom:0;height:104px;z-index:1;background:linear-gradient(#0000,#07080b 55%,#050506);border-top:1px solid #ffffff10}
.hero-road:before{content:"";position:absolute;left:0;right:0;bottom:22px;height:4px;background:linear-gradient(90deg,#f1c85a 0 50px,transparent 50px 150px) repeat-x;background-size:150px 100%;animation:roadMove .9s linear infinite;opacity:.8}
.hero-car{position:absolute;bottom:14px;left:0;width:min(300px,62vw);animation:heroDrive 10s linear infinite}
.hero{min-height:740px;padding-bottom:190px}
.role{font-size:12px;font-weight:800;border:1px solid #3a3f4a;border-radius:30px;padding:8px 13px;color:#cfd2d9;white-space:nowrap}
.role.boss{border-color:#d5b66d;color:#f2d38a;background:#2a210d}
.logout{border:1px solid #555b65;background:transparent;color:#fff;padding:11px 16px;border-radius:6px;font-weight:700}
.logout:hover{background:#b50916;border-color:#b50916}
.car-card{animation:fadeUp .6s both}
.car-image{overflow:hidden}
.car-image img{transition:transform .6s}
.car-card:hover .car-image img{transform:scale(1.08)}
.car-image:after{content:"";position:absolute;top:0;left:-70%;width:40%;height:100%;background:linear-gradient(100deg,transparent,#ffffff30,transparent);transform:skewX(-20deg);transition:left .8s;pointer-events:none}
.car-card:hover .car-image:after{left:140%}
.car-bottom{flex-wrap:wrap}
.car-bottom .acts{display:flex;gap:7px}
.car-bottom .colbtn{background:#1d2027;border:1px solid #3a3f4a;display:inline-flex;align-items:center;gap:6px}
.dot{width:11px;height:11px;border-radius:50%;border:1px solid #fff7;display:inline-block}
.cfg-grid{display:grid;grid-template-columns:1.55fr 1fr;gap:20px;align-items:start}
.cfg-scene{height:480px;border-radius:12px;border:1px solid var(--line)}
.cfg-car{position:absolute;left:50%;bottom:8%;width:min(640px,90%);transform:translateX(-50%);z-index:2}
.cfg-tag{position:absolute;top:18px;left:20px;z-index:3}
.cfg-tag p{margin:0;color:#aaa;font-size:11px;letter-spacing:1px}
.cfg-tag h3{font:800 38px 'Barlow Condensed',sans-serif;margin:2px 0;text-transform:uppercase}
.cfg-tag b{color:#f14a54}
.cfg-note{position:absolute;right:14px;top:14px;z-index:3;color:#7c818c;font-size:10px}
.cfg-panel{display:grid;gap:14px;align-content:start}
.cfg-panel label{display:grid;gap:7px;color:#c6c8ce;font-size:12px}
.cfg-panel select{background:#11141a;color:#fff;border:1px solid #353a44;border-radius:5px;padding:12px}
.cfg-label{margin:0;color:#c6c8ce;font-size:13px}
.swatches{display:flex;flex-wrap:wrap;gap:10px}
.sw{width:38px;height:38px;border-radius:50%;border:2px solid #ffffff33;cursor:pointer;transition:.2s;position:relative;padding:0}
.sw:hover{transform:scale(1.15)}
.sw.on{border-color:#fff;box-shadow:0 0 0 3px #e50918,0 0 16px #ffffff55}
.sw.custom{background:conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);display:block}
.sw.custom input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;padding:0;border:0}
.toggles{display:flex;gap:8px;flex-wrap:wrap}
.toggles button{background:#14171d;color:#c6c8ce;border:1px solid #353a44;border-radius:30px;padding:9px 14px;font-size:12px;font-weight:700}
.toggles button.on{background:#a80d19;border-color:#e50918;color:#fff}
.cfg-info{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cfg-info div{background:#0d0f14;border:1px solid var(--line);border-radius:6px;padding:10px}
.cfg-info small{display:block;color:#8d929c;font-size:10px}
.cfg-info b{font:700 20px 'Barlow Condensed',sans-serif}
.cfg-photo{width:100%;height:150px;object-fit:cover;border-radius:8px;border:1px solid var(--line)}
.redbtn:disabled{background:#444;box-shadow:none;cursor:not-allowed}
@keyframes cityMove{to{background-position-x:-600px}}
@keyframes roadMove{to{background-position-x:-190px}}
@keyframes bob{from{transform:translateY(0)}to{transform:translateY(-2.5px)}}
@keyframes flick{0%,100%{opacity:.95}50%{opacity:.6}}
@keyframes neonp{from{opacity:.4}to{opacity:.95}}
@keyframes flame{from{transform:scaleX(.85)}to{transform:scaleX(1.25)}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes fadeIn{to{opacity:1}}
@keyframes popIn{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}
@keyframes logoPulse{0%,100%{filter:drop-shadow(0 0 10px #e5091855)}50%{filter:drop-shadow(0 0 26px #e50918cc)}}
@keyframes letterIn{to{opacity:1;transform:none}}
@keyframes subIn{from{opacity:0;letter-spacing:0}to{opacity:1;letter-spacing:.7em}}
@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
@keyframes fadeOut{to{opacity:0}}
@keyframes driveIn{from{transform:translateX(-130vw)}to{transform:none}}
@keyframes launch{0%{transform:none}18%{transform:translateX(-36px) rotate(-1.2deg)}100%{transform:translateX(150vw)}}
@keyframes sl{to{transform:translateX(160vw)}}
@keyframes flash{0%,55%{opacity:0}80%,100%{opacity:1}}
@keyframes whiteOut{from{opacity:1}to{opacity:0}}
@keyframes heroDrive{from{transform:translateX(-340px)}to{transform:translateX(100vw)}}
@media(max-width:700px){.rating-layout,.detail-modal{grid-template-columns:1fr}.detail-modal>img{height:230px;min-height:230px}.detail-copy{padding:22px}.catalog-tabs button{flex:1;padding:12px 8px;font-size:12px}}
@media(max-width:900px){.game-layout{grid-template-columns:1fr}.cfg-real-photo{height:360px}.real-intro-car{width:80vw;right:0;height:30%}.hero-real-vehicle{width:90%;right:0;height:40%}.cfg-grid{grid-template-columns:1fr}.cfg-scene{height:340px}.role{display:none}.logout{padding:9px 10px;font-size:12px}.hero{padding-bottom:170px}}
@media(max-width:600px){.nirvana-mini{left:8px;bottom:8px;width:174px;padding:5px}.nirvana-mini iframe{width:100%;height:74px}.music{right:10px;bottom:10px}.game-score{min-width:95px;padding:9px}.race-track{height:440px}.arcade-top,.arcade-bottom{font-size:8px}.cfg-real-photo{height:290px}.cfg-main-image{padding:58px 8px 20px}.hero-real-vehicle{bottom:4%;height:34%}.real-intro-car{bottom:1%;height:25%}.hero{min-height:760px;padding-bottom:190px}.cfg-tag h3{font-size:28px}.intro-main{inset:0 0 27% 0}.topbar nav{order:3}}
@media(prefers-reduced-motion:reduce){.city,.road:before,.hero-road:before,.hero-car,.speedlines i{animation:none}}
`;
