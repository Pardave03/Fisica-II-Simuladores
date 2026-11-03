import {finiteInput, vectorValid, numbers, dot, norm} from './physics.js';
export const MU0 = 4*Math.PI*1e-7;
export const EXCLUSION = .25;

const fieldResult = field => field.every(Number.isFinite) && Number.isFinite(norm(field)) ? {field,magnitude:norm(field)} : {error:'Campo fuera del rango numérico.'};

export function dipoleField(moment, point) {
  if (![moment,point].every(vectorValid)) return {error:'Momento y posición deben contener tres números finitos.'};
  const m=numbers(moment), p=numbers(point), r=norm(p);
  if(r<=EXCLUSION) return {error:'Región excluida: r debe ser mayor que 0.25 m. El dipolo ideal es singular en el centro y no modela el interior del imán.'};
  const unit=p.map(v=>v/r), projection=dot(m,unit), coefficient=MU0/(4*Math.PI*r**3);
  return fieldResult(unit.map((v,i)=>coefficient*(3*projection*v-m[i])));
}

// Conductor sobre el eje Z; I positiva sale del plano XY (+Z).
export function wireField(current, point) {
  if(!finiteInput(current)||!vectorValid(point))return {error:'Completa la corriente y el punto con números finitos.'};
  const i=Number(current),[x,y]=numbers(point),r=Math.hypot(x,y);
  if(i===0)return fieldResult([0,0,0]);
  if(r<=1e-9)return {error:'El campo no está definido sobre el eje del conductor con I ≠ 0 (exclusión numérica r ≤ 10⁻⁹ m).'};
  const factor=MU0*i/(2*Math.PI*r*r);
  return fieldResult([-factor*y,factor*x,0]);
}

export function loopField(current,radius,z) {
  if(![current,radius,z].every(finiteInput))return {error:'Completa corriente, radio y posición axial con números finitos.'};
  const i=Number(current),r=Number(radius),a=Number(z);
  if(r<=0)return {error:'El radio de la espira debe ser mayor que cero.'};
  return fieldResult([0,0,MU0*i*r*r/(2*(r*r+a*a)**1.5)]);
}

export const momentVector=(m,angle)=>[Number(m)*Math.cos(Number(angle)*Math.PI/180),Number(m)*Math.sin(Number(angle)*Math.PI/180),0];

export function dipoleLines(moment) {
  const paths=[];
  const tangent=p=>{const r=dipoleField(moment,p);return r.error||r.magnitude===0?null:r.field.map(v=>v/r.magnitude);};
  for(let seed=0;seed<16;seed++){
    const a=seed*Math.PI/8,origin=[.28*Math.cos(a),.28*Math.sin(a),0];
    const trace=sign=>{let p=origin;const path=[p];
      for(let i=0;i<700;i++){
        const t=tangent(p);if(!t)break;
        const mid=p.map((v,j)=>v+sign*.0125*t[j]),u=tangent(mid);if(!u)break;
        const next=p.map((v,j)=>v+sign*.025*u[j]);
        if(Math.abs(next[0])>3||Math.abs(next[1])>3||norm(next)<=EXCLUSION)break;
        path.push(next);p=next;
      }return path;};
    const backward=trace(-1).reverse(),forward=trace(1);
    if(backward.length+forward.length>2)paths.push([...backward.slice(0,-1),...forward]);
  }
  return paths;
}
