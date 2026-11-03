import React,{lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {axes,finiteInput,norm,format as f,lorentz} from './physics.js';
import {MU0,dipoleField,wireField,loopField,momentVector} from './magneticFields.js';
import {particlePreset,particleVector,initialState,validateParticle,advance} from './trajectory.js';
import MagneticView2D from './MagneticView2D.jsx';
import './style.css';
const MagneticView3D=lazy(()=>import('./MagneticView3D.jsx'));
const INITIAL_MAGNET={moment:'1',angle:'0',x:'1',y:'0'};
const INITIAL_CURRENT={type:'wire',current:'5',distance:'1',angle:'0',radius:'.5',z:'0'};
const vectorText=v=>`(${v.map(f).join(', ')})`;
const modules={magnet:{label:'Imanes',title:'Campo de un imán',subtitle:'Un dipolo ideal. Un campo calculado.'},currents:{label:'Corrientes',title:'Campos de corrientes',subtitle:'La regla de la mano derecha, en números.'},particle:{label:'Fuerza de Lorentz',title:'Fuerza y movimiento',subtitle:'La trayectoria responde a los campos que configuras.'}};

function Field({id,label,unit,value,onChange,min,max}){
  return <label className="field" htmlFor={id}><span>{label}</span><div className="input-wrap"><input id={id} type="number" step="any" min={min} max={max} value={value} onChange={e=>onChange(e.target.value)}/><span className="unit">{unit}</span></div></label>;
}
function VectorInputs({title,prefix,config,onChange,unit,min,max}){
  return <fieldset><legend>{title}</legend><div className="vector-inputs">{axes.map(a=><Field key={a} id={`particle-${prefix}${a}`} label={`${prefix.toUpperCase()}${a} (${unit})`} unit={unit} value={config[`${prefix}${a}`]} min={min} max={max} onChange={v=>onChange(`${prefix}${a}`,v)}/>)}</div></fieldset>;
}
function VectorResult({label,value,unit}){
  return <article className="vector-result"><h4>{label} <small>({unit})</small></h4><p>{axes.map((a,i)=><span key={a}>{a.toUpperCase()}: <b>{f(value[i])}</b></span>)}</p><small>|{label}| = <strong>{f(norm(value))} {unit}</strong></small></article>;
}
function Formula({formula,children}){return <div className="formula-block"><p className="formula">{formula}</p><p className="substitution">{children}</p></div>;}
const blankSimulation=p=>({state:initialState(p),path:[],time:0,steps:0,status:'Lista para iniciar.'});

function App(){
  const [module,setModule]=useState('magnet'),[magnet,setMagnet]=useState({...INITIAL_MAGNET}),[current,setCurrent]=useState({...INITIAL_CURRENT});
  const [config,setConfig]=useState(()=>particlePreset()),[sim,setSim]=useState(()=>blankSimulation(particlePreset()));
  const [running,setRunning]=useState(false),[view,setView]=useState('3d'),[resetKey,setResetKey]=useState(0),[showLines,setShowLines]=useState(true),[showVectors,setShowVectors]=useState(true);
  const live=useRef(sim);
  const electric=useMemo(()=>particleVector(config,'e'),[config]),magnetic=useMemo(()=>particleVector(config,'b'),[config]);
  const particleError=validateParticle(config);
  const force=particleError?{error:particleError}:lorentz(config.q,config.mass,electric,magnetic,sim.state.slice(3));
  let inputError=null,result,point,moment;
  if(module==='magnet'){
    if(!Object.values(magnet).every(finiteInput))inputError='Completa momento, orientación y punto con números finitos.';
    else if(Number(magnet.moment)<0||Number(magnet.moment)>100||Math.abs(Number(magnet.angle))>360||[magnet.x,magnet.y].some(v=>Math.abs(Number(v))>3))inputError='Momento entre 0 y 100 A·m², orientación ±360° y punto entre ±3 m por eje.';
    moment=momentVector(magnet.moment,magnet.angle);point=[Number(magnet.x),Number(magnet.y),0];
    result=inputError?{error:inputError}:dipoleField(moment,point);
  }else if(module==='currents'){
    const relevant=current.type==='wire'?['current','distance','angle']:['current','radius','z'];
    if(!relevant.every(k=>finiteInput(current[k])))inputError='Completa los parámetros de la corriente y del punto.';
    else if(Math.abs(Number(current.current))>100)inputError='La corriente debe estar entre −100 y 100 A.';
    else if(current.type==='wire'&&(Number(current.distance)<0||Number(current.distance)>3||Math.abs(Number(current.angle))>360))inputError='Distancia entre 0 y 3 m; ángulo de posición entre −360° y 360°.';
    else if(current.type==='loop'&&(Number(current.radius)<=0||Number(current.radius)>2||Math.abs(Number(current.z))>3))inputError='Radio mayor que 0 y como máximo 2 m; posición axial entre −3 y 3 m.';
    const angle=Number(current.angle)*Math.PI/180;
    point=current.type==='wire'?[Number(current.distance)*Math.cos(angle),Number(current.distance)*Math.sin(angle),0]:[0,0,Number(current.z)];
    result=inputError?{error:inputError}:current.type==='wire'?wireField(current.current,point):loopField(current.current,current.radius,current.z);
  }
  const resetParticle=(p=config,status='Lista para iniciar.')=>{
    setRunning(false);const s={...blankSimulation(p),status};live.current=s;setSim(s);
  };
  const editParticle=(key,value)=>{const p={...config,[key]:value};setConfig(p);resetParticle(p,'Parámetros modificados. Trayectoria reiniciada.');};
  const applyPreset=name=>{const p=particlePreset(name);setConfig(p);resetParticle(p);setResetKey(v=>v+1);};
  const pause=()=>{setRunning(false);const s={...live.current,status:'Pausada.'};live.current=s;setSim(s);};
  const start=()=>{
    if(particleError||force.error)return;
    let s=live.current;
    if(s.time>=Number(config.duration)-1e-8||s.status.startsWith('Detenida'))s=blankSimulation(config);
    if(!s.path.length)s={...s,path:[s.state.slice(0,3)]};
    live.current=s;setSim(s);setRunning(true);
  };
  useEffect(()=>{
    if(!running)return;let frame;
    const tick=()=>{
      let s=live.current;const path=[...s.path],deadline=performance.now()+10;let stopped=false;
      for(let n=0;n<16&&performance.now()<deadline;n++){
        const remaining=Number(config.duration)-s.time;
        if(remaining<=1e-12){s={...s,status:'Tiempo de simulación completado.'};stopped=true;break;}
        if(s.steps>=20000){s={...s,status:'Detenida: límite de 20 000 pasos.'};stopped=true;break;}
        const next=advance(config,s.state,remaining);
        if(next.error){s={...s,status:next.error};stopped=true;break;}
        path.push(next.state.slice(0,3));s={...s,state:next.state,time:s.time+next.dt,steps:s.steps+1,status:'Simulando…'};
      }
      s={...s,path};live.current=s;setSim(s);if(stopped)setRunning(false);else frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[running,config]);
  const switchModule=value=>{if(running)pause();setModule(value);};
  const resetModule=()=>{
    if(module==='magnet')setMagnet({...INITIAL_MAGNET});
    else if(module==='currents')setCurrent({...INITIAL_CURRENT});
    else applyPreset('circle');
    setShowLines(true);setShowVectors(true);
  };
  const input=(object,setter,key,label,unit,min,max)=><Field id={`${module}-${key}`} label={label} unit={unit} value={object[key]} min={min} max={max} onChange={v=>setter(p=>({...p,[key]:v}))}/>;
  return <main>
    <div className="topbar"><a href="https://github.com/kakatsumi/Fisica-II-Simuladores" target="_blank" rel="noreferrer" className="brand"><span className="brand-icon">φ</span>Física II <span className="slash">/</span> Laboratorio de magnetismo</a><span className="university">UNIVERSIDAD PERUANA UNIÓN</span></div>
    <header><div><span className="eyebrow">UNIDAD IV · CAMPOS Y MOVIMIENTO</span><h1>Fuerza y campo<br/><em>magnético.</em></h1><p>Explora el campo. Comprueba la fuerza. Sigue la trayectoria.</p></div><div className="hero-formula">F = q(E + v × B)<small>FÍSICA II · MODELOS IDEALES</small></div></header>
    <nav aria-label="Módulos" className="module-selector">{Object.entries(modules).map(([key,item],index)=><button key={key} className={module===key?'selected':''} aria-pressed={module===key} onClick={()=>switchModule(key)}><span>0{index+1}</span>{item.label}<i/></button>)}</nav>
    <div className="workspace">
      <aside className="card controls"><div className="section-heading"><h2>Parámetros</h2><span className="small-label">ENTRADAS · SI</span></div>
        {module==='magnet'?<>
          <p className="muted">Dipolo en el origen, orientado en el plano XY.</p>
          {input(magnet,setMagnet,'moment','Momento dipolar |m|','A·m²',0,100)}
          {input(magnet,setMagnet,'angle','Orientación de m desde +x','°',-360,360)}
          <fieldset><legend>Punto de evaluación · z = 0</legend>{input(magnet,setMagnet,'x','Posición X','m',-3,3)}{input(magnet,setMagnet,'y','Posición Y','m',-3,3)}</fieldset>
          <p className="note">El momento apunta de S a N. Se excluye r ≤ 0.25 m; el modelo no describe el interior del imán.</p>
        </>:module==='currents'?<>
          <label className="select-field" htmlFor="source-type"><span>Modelo de corriente</span><select id="source-type" value={current.type} onChange={e=>setCurrent(p=>({...p,type:e.target.value}))}><option value="wire">Conductor rectilíneo largo</option><option value="loop">Espira circular · eje Z</option></select></label>
          {input(current,setCurrent,'current','Corriente I (con signo)','A',-100,100)}
          <button className="small-button" disabled={!finiteInput(current.current)} onClick={()=>setCurrent(p=>({...p,current:String(-Number(p.current))}))}>Invertir sentido de I</button>
          {current.type==='wire'?<fieldset><legend>Punto en coordenadas polares · z = 0</legend>{input(current,setCurrent,'distance','Distancia perpendicular r','m',0,3)}{input(current,setCurrent,'angle','Ángulo desde +x','°',-360,360)}</fieldset>:<>{input(current,setCurrent,'radius','Radio de la espira R','m',0,2)}{input(current,setCurrent,'z','Punto sobre el eje Z','m',-3,3)}</>}
          <p className="note">{current.type==='wire'?'I positiva sale del plano (+z); el campo gira en sentido antihorario visto desde +z.':'Espira en el plano XY. I positiva es antihoraria vista desde +z y produce Bz positivo sobre su eje.'}</p>
        </>:<>
          <label className="select-field" htmlFor="particle-preset"><span>Ejemplo físico</span><select id="particle-preset" defaultValue="" onChange={e=>{if(e.target.value)applyPreset(e.target.value);e.target.value='';}}><option value="">Seleccionar ejemplo…</option><option value="circle">Movimiento circular</option><option value="helix">Movimiento helicoidal</option><option value="electric">Campo eléctrico uniforme</option><option value="crossed">Campos cruzados sin cancelación</option><option value="selector">Selector de velocidades</option></select></label>
          <Field id="particle-q" label="Carga q (con signo)" unit="C" value={config.q} min={-10} max={10} onChange={v=>editParticle('q',v)}/>
          <Field id="particle-mass" label="Masa m" unit="kg" value={config.mass} min={1e-32} max={100} onChange={v=>editParticle('mass',v)}/>
          <VectorInputs title="Posición inicial" prefix="" config={config} onChange={editParticle} unit="m" min={-5} max={5}/>
          <VectorInputs title="Velocidad inicial" prefix="v" config={config} onChange={editParticle} unit="m/s" min={-100} max={100}/>
          <VectorInputs title="Campo eléctrico uniforme" prefix="e" config={config} onChange={editParticle} unit="N/C" min={-100} max={100}/>
          <VectorInputs title="Campo magnético uniforme" prefix="b" config={config} onChange={editParticle} unit="T" min={-10} max={10}/>
          <Field id="particle-duration" label="Tiempo físico total" unit="s" value={config.duration} min={0} max={20} onChange={v=>editParticle('duration',v)}/>
          <p className="note">Modificar un parámetro reinicia la trayectoria. Los ejemplos usan unidades SI y valores de demostración, no partículas subatómicas específicas.</p>
        </>}
        <button className="reset-button" onClick={resetModule}>↺ Restablecer módulo</button>
      </aside>
      <div className="content">
        <section className="card visual"><div className="section-heading"><div><span className="small-label">MODELO INTERACTIVO</span><h2>{modules[module].title}</h2><p className="muted">{modules[module].subtitle}</p></div><span className="live-badge">Cálculo en tiempo real</span></div>
          <div className="view-toolbar">{module==='particle'?<><div className="view-tabs"><button aria-pressed={view==='3d'} className={view==='3d'?'active':''} onClick={()=>setView('3d')}>3D</button><button aria-pressed={view==='2d'} className={view==='2d'?'active':''} onClick={()=>setView('2d')}>Proyección XY</button></div><button className="text-button" onClick={()=>setResetKey(v=>v+1)}>Restablecer cámara</button></>:<><label><input type="checkbox" checked={showLines} onChange={e=>setShowLines(e.target.checked)}/> Líneas de campo</label>{module==='magnet'&&<label><input type="checkbox" checked={showVectors} onChange={e=>setShowVectors(e.target.checked)}/> Vectores</label>}</>}</div>
          {module==='particle'?(view==='3d'?<Suspense fallback={<p className="note">Cargando vista 3D…</p>}><MagneticView3D path={sim.path} state={sim.state} electric={electric} magnetic={magnetic} resetKey={resetKey}/></Suspense>:<MagneticView2D kind="trajectory" config={{}} path={sim.path} state={sim.state}/>):inputError?<p className="error" role="alert">{inputError}</p>:<MagneticView2D kind={module==='magnet'?'dipole':current.type} config={module==='magnet'?magnet:current} point={point} showLines={showLines} showVectors={showVectors} onPoint={module==='magnet'?p=>setMagnet(m=>({...m,x:p[0].toFixed(5),y:p[1].toFixed(5)})):current.type==='wire'?p=>setCurrent(c=>({...c,distance:Math.hypot(p[0],p[1]).toFixed(5),angle:(Math.atan2(p[1],p[0])*180/Math.PI).toFixed(5)})):null}/>}
          <p className="plot-caption">{module==='magnet'?'Clic en el plano para elegir P. Líneas integradas del campo exterior: salen de N y entran en S. La barra es esquemática.':module==='currents'?(current.type==='wire'?'Clic para elegir el punto. Las circunferencias y sus flechas siguen la regla de la mano derecha.':'Espira esquemática en perspectiva. Solo se evalúa el campo sobre el eje Z; no hay cálculo fuera del eje.'):'Arrastra para girar; rueda para zoom; botón derecho para desplazar. X rojo, Y verde, Z azul. Flechas: velocidad ocre, E rosa, B violeta. Sus longitudes no representan magnitudes.'}</p>
        </section>
        {module==='particle'?<>
          <section className="card simulation-controls"><div className="button-row"><button className="primary" disabled={running||Boolean(particleError)||Boolean(force.error)} onClick={start}>Iniciar / continuar</button><button disabled={!running} onClick={pause}>Pausar</button><button onClick={()=>resetParticle()}>Reiniciar</button></div><div className="status-line" aria-live="polite"><b>{sim.status}</b><span>t = {f(sim.time)} s · {sim.steps} pasos</span></div><div className="state-values"><p>Posición: <b>{vectorText(sim.state.slice(0,3))} m</b></p><p>Velocidad: <b>{vectorText(sim.state.slice(3))} m/s</b></p><p>Rapidez: <b>{f(norm(sim.state.slice(3)))} m/s</b></p></div></section>
          {force.error?<p className="error" role="alert">{force.error}</p>:<section className="card results"><div className="section-heading"><h3>Fuerza actual y aceleración</h3><span className="small-label">COMPONENTES X · Y · Z</span></div><div className="vector-grid"><VectorResult label="F_E" value={force.electricForce} unit="N"/><VectorResult label="F_B" value={force.magneticForce} unit="N"/><VectorResult label="F" value={force.force} unit="N"/><VectorResult label="a" value={force.acceleration} unit="m/s²"/></div>
            <Formula formula="F = q(E + v × B); F_E = qE; F_B = q(v × B); a = F/m">q = {f(Number(config.q))} C; m = {f(Number(config.mass))} kg; E = {vectorText(electric)} N/C; B = {vectorText(magnetic)} T; v = {vectorText(sim.state.slice(3))} m/s. v × B = {vectorText(force.vxB)} N/C. F = ({f(Number(config.q))}) × [{vectorText(electric)} + {vectorText(force.vxB)}] = {vectorText(force.force)} N; a = {vectorText(force.force)} / {f(Number(config.mass))} = {vectorText(force.acceleration)} m/s².</Formula>
            {force.radius!==null&&<div className="insight"><b>Referencia para E = 0</b><p>r = m v⊥ / (|q| |B|) = ({f(Number(config.mass))} × {f(force.vPerpendicular)}) / ({f(Math.abs(Number(config.q)))} × {f(norm(magnetic))}) = {f(force.radius)} m. v∥ = {f(force.vParallel)} m/s. {force.vPerpendicular===0?'Sin componente perpendicular no hay giro.':force.vParallel===0?'Movimiento circular ideal.':'Movimiento helicoidal ideal.'}</p></div>}
            <div className={force.selector?'insight success':'insight'}><b>{force.selector?'Selector: cancelación vectorial verificada':'Condición del selector de velocidades'}</b><p>{force.selector?`E + v × B ≈ 0 y v ⟂ B. Para esta orientación, |v| = |E|/|B| = ${f(force.selectorSpeed)} m/s; las fuerzas se cancelan dentro de la tolerancia numérica.`:'Solo se muestra v = E/B como condición de cancelación cuando E y B son perpendiculares, v es perpendicular a B y E + v × B ≈ 0. Igualar magnitudes no garantiza fuerza nula.'}</p></div>
          </section>}
          <p className="note">Modelo clásico de campos uniformes. La partícula no altera los campos. RK4 con paso controlado; se detiene por dominio ±20 m, rapidez &gt; 10⁵ m/s, paso insuficiente o 20 000 pasos. La animación no está sincronizada con el tiempo físico.</p>
        </>:result?.error?<p className="error" role="alert">{result.error}</p>:<section className="card results"><div className="section-heading"><h3>Campo en el punto P</h3><span className="small-label">TESLAS · SI</span></div><div className="field-summary"><div><span>Magnitud |B|</span><p><strong>{f(result.magnitude)}</strong> T</p></div><div><span>Posición P (m)</span><p>{vectorText(point)}</p></div></div><VectorResult label="B" value={result.field} unit="T"/>
          {module==='magnet'?<><Formula formula="B = μ₀/(4πr³) [3(m · r̂)r̂ − m]">μ₀ = {f(MU0)} N/A²; m = {vectorText(moment)} A·m²; r = {f(norm(point))} m; r̂ = {vectorText(point.map(v=>v/norm(point)))}. B = [{f(MU0)}/(4π × {f(norm(point))}³)] × [3 × {f(moment.reduce((sum,v,i)=>sum+v*point[i]/norm(point),0))} × {vectorText(point.map(v=>v/norm(point)))} − {vectorText(moment)}] = {vectorText(result.field)} T.</Formula><p className="insight">Aproximación de dipolo ideal fuera del imán; no es una simulación exacta de un imán real. Las líneas se integran siguiendo B. El momento cambia la intensidad; su orientación modifica el sentido espacial.</p></>:current.type==='wire'?<><Formula formula="|B| = μ₀ |I|/(2πr); B = μ₀I/(2πr²) (−y, x, 0)">{Number(current.current)===0&&Number(current.distance)===0?<>I = 0 A: B = (0, 0, 0) T. Sin corriente no se efectúa la división por r.</>:<>|B| = ({f(MU0)} × {f(Math.abs(Number(current.current)))}) / (2π × {f(Number(current.distance))}) = {f(result.magnitude)} T. B = {vectorText(result.field)} T.</>}</Formula><p className="insight">Conductor ideal infinito sobre Z. El campo rodea al eje; invertir la corriente invierte sus flechas. La coordenada Z no afecta el resultado del conductor infinito.</p></>:<><Formula formula="Bz = μ₀ I R² / [2(R² + z²)^(3/2)]">Bz = ({f(MU0)} × {f(Number(current.current))} × {f(Number(current.radius))}²) / [2({f(Number(current.radius))}² + {f(Number(current.z))}²)^(3/2)] = {f(result.field[2])} T. Sentido: {result.field[2]>0?'+Z':result.field[2]<0?'−Z':'campo nulo'}.</Formula><p className="insight">Espira ideal en el plano XY. La expresión solo es válida sobre su eje Z. El dibujo de la espira fuera del eje es esquemático.</p></>}
        </section>}
      </div>
    </div>
    <footer><span>Pedro Ricardo Alva Pardave · Física II</span><span>UPeU · Unidad IV · Sin backend ni almacenamiento</span></footer>
  </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
