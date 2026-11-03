import test from 'node:test';
import assert from 'node:assert/strict';
import {cross,dot,norm,lorentz,format} from './physics.js';
import {MU0,dipoleField,wireField,loopField,dipoleLines} from './magneticFields.js';
import {particlePreset,initialState,validateParticle,advance} from './trajectory.js';

function close(a,b,tol=1e-9){assert.ok(Math.abs(a-b)<=tol*Math.max(1e-6,Math.abs(b)),`${a} no coincide con ${b}`);}
function vectorClose(a,b,tol=1e-9){a.forEach((v,i)=>close(v,b[i],tol));}
function simulate(p,duration){let state=initialState(p),time=0,steps=0;while(duration-time>1e-8){const r=advance(p,state,duration-time);assert.ok(!r.error,r.error);state=r.state;time+=r.dt;assert.ok(++steps<=20000);}return {state,time,steps};}

test('01 · Dipolo axial: m=1 A·m² y r=1 m → Bx=2×10⁻⁷ T',()=>vectorClose(dipoleField([1,0,0],[1,0,0]).field,[2e-7,0,0]));
test('02 · Dipolo ecuatorial: m=1 A·m² y r=1 m → Bx=−10⁻⁷ T',()=>vectorClose(dipoleField([1,0,0],[0,1,0]).field,[-1e-7,0,0]));
test('03 · Dipolo: origen y esfera excluida se rechazan',()=>{for(const p of [[0,0,0],[.1,0,0],[.25,0,0]])assert.ok(dipoleField([1,0,0],p).error);});
test('04 · Conductor: I=5 A y r=1 m → By=10⁻⁶ T',()=>vectorClose(wireField(5,[1,0,0]).field,[0,1e-6,0]));
test('05 · Invertir I invierte el campo del conductor',()=>vectorClose(wireField(-5,[1,0,0]).field,[0,-1e-6,0]));
test('06 · Espira central: I=5 A, R=0.5 m → Bz=μ₀I/(2R)',()=>close(loopField(5,.5,0).field[2],MU0*5));
test('07 · Espira fuera del centro: z=R=0.5 m',()=>close(loopField(5,.5,.5).field[2],MU0*5/(2**2.5*.5)));
test('08 · Producto cruz: x×y=z y x×z=−y',()=>{assert.deepEqual(cross([1,0,0],[0,1,0]),[0,0,1]);assert.deepEqual(cross([1,0,0],[0,0,1]),[0,-1,0]);});
test('09 · Fuerza magnética perpendicular a la velocidad',()=>{const r=lorentz(2,1,[0,0,0],[1,2,3],[3,-1,2]);close(dot(r.magneticForce,[3,-1,2]),0);});
test('10 · v paralela a B produce fuerza magnética nula',()=>vectorClose(lorentz(1,1,[0,0,0],[0,0,2],[0,0,3]).magneticForce,[0,0,0]));
test('11 · Fuerza eléctrica qE, q=−2 C',()=>vectorClose(lorentz(-2,1,[1,2,3],[0,0,0],[0,0,0]).electricForce,[-2,-4,-6]));
test('12 · Fuerza total y aceleración: q=2, m=4, E=(1,2,0), v=x, B=z',()=>{const r=lorentz(2,4,[1,2,0],[0,0,1],[1,0,0]);vectorClose(r.force,[2,2,0]);vectorClose(r.acceleration,[.5,.5,0]);});
test('13 · Movimiento circular: un cuarto de vuelta',()=>{const r=simulate(particlePreset(),Math.PI/2);vectorClose(r.state.slice(0,3),[1,0,0],1e-4);vectorClose(r.state.slice(3),[0,-1,0],1e-4);});
test('14 · Hélice: una vuelta con vz=0.3 m/s',()=>{const r=simulate(particlePreset('helix'),2*Math.PI);vectorClose(r.state.slice(0,3),[0,1,.6*Math.PI],1e-3);close(r.state[5],.3);});
test('15 · Campo eléctrico: a=0.5 m/s², t=4 s → x=4 m y vx=2 m/s',()=>{const r=simulate(particlePreset('electric'),4);close(r.state[0],4);close(r.state[3],2);});
test('16 · Selector: E=y, B=z y v=x cancela fuerzas y conserva recta',()=>{const p=particlePreset('selector'),r=lorentz(1,1,[0,1,0],[0,0,1],[1,0,0]);assert.ok(r.selector);vectorClose(r.force,[0,0,0]);vectorClose(simulate(p,2).state.slice(0,3),[2,0,0]);});
test('17 · Carga negativa invierte el giro',()=>{const p=particlePreset(),positive=simulate(p,.2),negative=simulate({...p,q:'-1'},.2);assert.ok(positive.state[1]<1);assert.ok(negative.state[1]>1);close(positive.state[4],-negative.state[4]);});
test('18 · Masa cero y negativa se rechazan',()=>{for(const m of [0,-1]){assert.ok(validateParticle({...particlePreset(),mass:m}));assert.ok(lorentz(1,m,[0,0,0],[0,0,1],[1,0,0]).error);}});
test('19 · Entradas vacías, no finitas e incompletas se rechazan',()=>{for(const v of ['',NaN,Infinity,'abc',null,false]){assert.ok(validateParticle({...particlePreset(),q:v}));assert.ok(wireField(v,[1,0,0]).error);}assert.ok(validateParticle({mass:1}));assert.ok(loopField(1,0,0).error);assert.ok(dipoleField([1,0,0],[NaN,0,0]).error);});
test('20 · Estabilidad RK4: rapidez y solución analítica después de 20 s',()=>{const r=simulate(particlePreset(),20);close(norm(r.state.slice(3)),1,1e-7);vectorClose(r.state.slice(0,3),[Math.sin(20),Math.cos(20),0],1e-7);});
test('21 · Igualar |v|=E/B con orientación incorrecta no activa selector',()=>{const r=lorentz(1,1,[0,1,0],[0,0,1],[-1,0,0]);assert.equal(r.selector,false);vectorClose(r.force,[0,2,0]);});
test('22 · Eje del conductor: singular con I≠0; sin corriente B=0',()=>{assert.ok(wireField(1,[0,0,5]).error);vectorClose(wireField(0,[0,0,0]).field,[0,0,0]);});
test('23 · Partícula neutra: movimiento libre y sin fuerza',()=>{const p={...particlePreset(),q:'0'},r=simulate(p,1);vectorClose(r.state.slice(0,3),[1,1,0]);vectorClose(r.state.slice(3),[1,0,0]);});
test('24 · Límites numéricos: frecuencia excesiva y salida del dominio',()=>{assert.ok(advance({...particlePreset(),mass:'1e-32'},initialState(particlePreset()),.01).error);assert.ok(advance({...particlePreset(),q:0},[20,0,0,100,0,0],.01).error);});
test('25 · Las líneas del dipolo siguen el campo evaluado',()=>{const paths=dipoleLines([1,0,0]);assert.ok(paths.length>0);let checked=0;for(const path of paths)for(let i=1;i<path.length;i+=20){const a=path[i-1],b=path[i],d=b.map((v,j)=>v-a[j]),mid=a.map((v,j)=>(v+b[j])/2),r=dipoleField([1,0,0],mid);if(!r.error){assert.ok(dot(d,r.field)/(norm(d)*r.magnitude)>.99);checked++;}}assert.ok(checked>20);});
test('26 · Radio de Larmor y componente paralela',()=>{const r=lorentz(1,1,[0,0,0],[0,0,1],[1,0,.3]);close(r.radius,1);close(r.vParallel,.3);close(r.vPerpendicular,1);});
test('27 · Campo de espira simétrico en z e inversión de corriente',()=>{close(loopField(5,.5,1).field[2],loopField(5,.5,-1).field[2]);close(loopField(-5,.5,1).field[2],-loopField(5,.5,1).field[2]);});
test('28 · Formato seguro y límites de configuración',()=>{assert.equal(format(NaN),'—');assert.equal(format(Infinity),'—');for(const v of [{duration:0},{duration:21},{bx:11},{ex:101},{vx:101},{x:6},{q:11}])assert.ok(validateParticle({...particlePreset(),...v}));});
