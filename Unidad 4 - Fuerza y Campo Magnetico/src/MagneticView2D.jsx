import React, {useMemo, useId} from 'react';
import {dipoleField, dipoleLines, momentVector} from './magneticFields.js';
import {format as f, norm} from './physics.js';

const center=[360,240],scale=65;
const xy=p=>[center[0]+scale*p[0],center[1]-scale*p[1]];
const pathData=points=>points.map((p,i)=>`${i?'L':'M'}${xy(p).join(' ')}`).join(' ');

export default function MagneticView2D({kind,config,point,onPoint,showLines=true,showVectors=true,path=[],state=null}) {
  const id=useId().replaceAll(':','');
  const moment=useMemo(()=>kind==='dipole'?momentVector(config.moment,config.angle):[0,0,0],[kind,config.moment,config.angle]);
  const lines=useMemo(()=>kind==='dipole'&&showLines?dipoleLines(moment):[],[kind,moment,showLines]);
  const arrow=(a,b,color='#8575b2',key)=> <path key={key} d={pathData([a,b])} fill="none" stroke={color} strokeWidth="1.5" markerEnd={`url(#${id})`}/>;
  const grid=[];
  for(let n=-3;n<=3;n++){
    grid.push(<path key={`x${n}`} d={pathData([[n,-3,0],[n,3,0]])} className={n===0?'axis':'grid-line'}/>);
    grid.push(<path key={`y${n}`} d={pathData([[-3,n,0],[3,n,0]])} className={n===0?'axis':'grid-line'}/>);
    if(n!==0){grid.push(<text key={`tx${n}`} x={xy([n,0])[0]-4} y="258" className="tick">{n}</text>);grid.push(<text key={`ty${n}`} x="369" y={xy([0,n])[1]+4} className="tick">{n}</text>);}
  }
  const vectors=[];
  if(kind==='dipole'&&showVectors)for(let y=-2.7;y<=2.71;y+=.6)for(let x=-2.7;x<=2.71;x+=.6){
    const r=dipoleField(moment,[x,y,0]);if(r.error||r.magnitude===0)continue;
    vectors.push(arrow([x,y,0],[x+.2*r.field[0]/r.magnitude,y+.2*r.field[1]/r.magnitude,0],'#a79bbf',`${x}:${y}`));
  }
  const current=Number(config.current),radius=Number(config.radius),z=Number(config.z);
  const p=point?.every(Number.isFinite)?xy(point):null;
  return <div className="svg-scroll"><svg viewBox="0 0 720 480" role="img" aria-label={kind==='dipole'?'Campo del dipolo magnético en el plano XY':kind==='wire'?'Campo circular del conductor sobre el eje Z':kind==='loop'?'Espira esquemática y campo evaluado solo en su eje Z':'Proyección XY de la trayectoria'} onClick={event=>{
    if(!onPoint)return;const rect=event.currentTarget.getBoundingClientRect();
    const p=[((event.clientX-rect.left)*720/rect.width-360)/scale,(240-(event.clientY-rect.top)*480/rect.height)/scale,0];
    if(Math.abs(p[0])<=3&&Math.abs(p[1])<=3)onPoint(p);
  }}>
    <defs><marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs>
    {kind!=='loop'&&<>{grid}<text x="573" y="244" className="tick">x (m)</text><text x="370" y="34" className="tick">y (m)</text></>}
    {kind==='dipole'&&<>
      {vectors}{lines.map((line,i)=><g key={i}><path d={pathData(line)} className="field-line"/>{line.filter((_,j)=>j>0&&j%35===0).map((p,j)=>{const r=dipoleField(moment,p);return !r.error&&r.magnitude>0?arrow(p,p.map((v,k)=>v+.07*r.field[k]/r.magnitude),'#8170a9',j):null;})}</g>)}
      <circle cx="360" cy="240" r={.25*scale} className="excluded"/>
      <g transform={`translate(360 240) rotate(${-Number(config.angle)})`}><rect x="-14" y="-8" width="14" height="16" fill="#3477b8"/><rect x="0" y="-8" width="14" height="16" fill="#cb5869"/><text x="-7" y="3.5" textAnchor="middle" fill="white" fontSize="9">S</text><text x="7" y="3.5" textAnchor="middle" fill="white" fontSize="9">N</text></g>
      <text x="30" y="430" className="plot-label">Dipolo ideal · región excluida: r ≤ 0.25 m</text>
    </>}
    {kind==='wire'&&<>
      {showLines&&current!==0&&[.5,1,1.5,2,2.5].map(r=><g key={r}><circle cx="360" cy="240" r={r*scale} className="field-line"/>{[0,Math.PI/2,Math.PI,3*Math.PI/2].map(a=>{const p=[r*Math.cos(a),r*Math.sin(a),0];const sign=Math.sign(current);return arrow(p,[p[0]-sign*.15*Math.sin(a),p[1]+sign*.15*Math.cos(a),0],'#8170a9',a);})}</g>)}
      <circle cx="360" cy="240" r="13" fill="#ede6fa" stroke="#8666b7"/>
      {current>0?<circle cx="360" cy="240" r="4" fill="#6948a3"/>:current<0?<path d="M354 234L366 246M354 246L366 234" stroke="#6948a3" strokeWidth="2"/>:<text x="360" y="245" textAnchor="middle" fontSize="13">0</text>}
      <text x="30" y="430" className="plot-label">{current>0?'⊙ I sale del plano (+z) · B antihorario':current<0?'⊗ I entra al plano (−z) · B horario':'I = 0 A · campo nulo'}</text>
    </>}
    {kind==='loop'&&<>
      <path d="M120 240H610" className="axis"/><text x="620" y="245" className="tick">z (m)</text>
      {[-3,-2,-1,0,1,2,3].map(n=><g key={n}><path d={`M${360+n*scale} 235V245`} className="axis"/><text x={355+n*scale} y="266" className="tick">{n}</text></g>)}
      <ellipse cx="360" cy="240" rx={radius*scale*.25} ry={radius*scale} fill="#a68bc30c" stroke="#9a73c3" strokeWidth="3"/>
      <text x="390" y={215-radius*scale} className="plot-label">R = {f(radius)} m</text>
      {showLines&&current!==0&&[-2.5,-1.5,-.5,.5,1.5,2.5].map((a,i)=>arrow([a,0,0],[a+.25*Math.sign(current),0,0],'#8170a9',i))}
      <circle cx={360+z*scale} cy="240" r="6" className="evaluation"/><text x={366+z*scale} y="225" className="plot-label">P</text>
      <text x="30" y="404" className="plot-label">Espira en perspectiva: dibujo esquemático fuera del eje.</text>
      <text x="30" y="428" className="plot-label">I &gt; 0: antihorario visto desde +z. Campo calculado únicamente sobre z.</text>
    </>}
    {kind==='trajectory'&&<>
      {path.length>1&&<path d={pathData(path)} className="trajectory-line"/>}
      {state&&state.every(Number.isFinite)&&<><circle cx={xy(state)[0]} cy={xy(state)[1]} r="6" fill="#da9252"/>{Math.hypot(state[3],state[4])>0&&arrow(state,[state[0]+.3*state[3]/Math.hypot(state[3],state[4]),state[1]+.3*state[4]/Math.hypot(state[3],state[4]),0],'#c88446','velocity')}</>}
      <text x="30" y="430" className="plot-label">Proyección XY · el movimiento en Z se consulta en los resultados y la vista 3D.</text>
    </>}
    {p&&kind!=='loop'&&<g><circle cx={p[0]} cy={p[1]} r="5" className="evaluation"/><text x={p[0]+9} y={p[1]-10} className="plot-label">P</text></g>}
  </svg></div>;
}
