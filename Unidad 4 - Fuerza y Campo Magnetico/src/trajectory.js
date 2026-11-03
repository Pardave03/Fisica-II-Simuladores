import {axes,finiteInput,norm,lorentz,numbers} from './physics.js';

export function particlePreset(name='circle') {
  const p={q:'1',mass:'1',x:'0',y:'1',z:'0',vx:'1',vy:'0',vz:'0',ex:'0',ey:'0',ez:'0',bx:'0',by:'0',bz:'1',duration:'6.283185307179586'};
  if(name==='helix')return {...p,vz:'0.3',duration:'12'};
  if(name==='electric')return {...p,y:'0',vx:'0',ex:'0.5',bz:'0',duration:'4'};
  if(name==='selector')return {...p,y:'0',ey:'1',duration:'5'};
  if(name==='crossed')return {...p,y:'0',ey:'0.5',duration:'10'};
  return p;
}
export const particleVector=(p,prefix)=>axes.map(a=>Number(p[`${prefix}${a}`]));
export const initialState=p=>[...particleVector(p,''),...particleVector(p,'v')];

export function validateParticle(p) {
  if(!Object.keys(particlePreset()).every(key=>finiteInput(p[key])))return 'Completa todos los parámetros con números finitos.';
  if(Number(p.mass)<=0)return 'La masa debe ser mayor que cero.';
  if(Number(p.mass)<1e-32||Number(p.mass)>100)return 'Masa permitida: de 10⁻³² a 100 kg.';
  if(Math.abs(Number(p.q))>10)return 'La carga debe estar entre −10 y 10 C.';
  if(axes.some(a=>Math.abs(Number(p[a]))>5))return 'Posición inicial: entre −5 y 5 m por eje.';
  if(axes.some(a=>Math.abs(Number(p[`v${a}`]))>100))return 'Velocidad inicial: entre −100 y 100 m/s por eje.';
  if(axes.some(a=>Math.abs(Number(p[`e${a}`]))>100||Math.abs(Number(p[`b${a}`]))>10))return 'Campos: |E_i| ≤ 100 N/C y |B_i| ≤ 10 T.';
  if(Number(p.duration)<=0||Number(p.duration)>20)return 'El tiempo debe ser mayor que cero y como máximo 20 s.';
  return null;
}

export function rk4(state,dt,q,mass,electric,magnetic) {
  const derivative=s=>{const r=lorentz(q,mass,electric,magnetic,s.slice(3));if(r.error)throw Error(r.error);return [...s.slice(3),...r.acceleration];};
  const add=(k,factor)=>state.map((v,i)=>v+factor*k[i]);
  const a=derivative(state),b=derivative(add(a,dt/2)),c=derivative(add(b,dt/2)),d=derivative(add(c,dt));
  return state.map((v,i)=>v+dt*(a[i]+2*b[i]+2*c[i]+d[i])/6);
}

export function advance(p,state,maxDt) {
  const q=Number(p.q),mass=Number(p.mass),e=particleVector(p,'e'),b=particleVector(p,'b');
  const omega=Math.abs(q)*norm(b)/mass;
  let dt=Math.min(.01,maxDt,omega>0?.025/omega:Infinity);
  try{
    for(let attempt=0;attempt<18;attempt++){
      if(dt<1e-9)return {error:'Detenida: se requiere un paso menor que 10⁻⁹ s. Aumenta la masa o reduce carga/campos.'};
      const full=rk4(state,dt,q,mass,e,b),half=rk4(state,dt/2,q,mass,e,b),next=rk4(half,dt/2,q,mass,e,b);
      const error=Math.max(...next.map((v,i)=>Math.abs(v-full[i])/(1+Math.abs(v))));
      const displacement=norm(next.slice(0,3).map((v,i)=>v-state[i]));
      if(!next.every(Number.isFinite))return {error:'Detenida: resultado fuera del rango numérico.'};
      if(error>1e-8||displacement>.05){dt/=2;continue;}
      if(next.slice(0,3).some(v=>Math.abs(v)>20)||norm(next.slice(3))>1e5)return {error:'Detenida: dominio de ±20 m o rapidez máxima de 10⁵ m/s superados.'};
      return {state:next,dt};
    }
    return {error:'Detenida: no se logró un paso suficientemente preciso.'};
  }catch(error){return {error:`Detenida: ${error.message}`};}
}
