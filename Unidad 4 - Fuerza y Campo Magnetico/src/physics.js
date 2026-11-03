export const axes = ['x', 'y', 'z'];
export const norm = v => Math.hypot(...v);
export const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
export const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
export const finiteInput = v => (typeof v === 'number' || typeof v === 'string') && String(v).trim() !== '' && Number.isFinite(Number(v));
export const vectorValid = v => Array.isArray(v) && v.length === 3 && v.every(finiteInput);
export const numbers = v => v.map(Number);
export const format = v => {
  if (!Number.isFinite(v)) return '—';
  if (v === 0) return '0';
  return Math.abs(v) < .001 || Math.abs(v) >= 1e5 ? v.toExponential(5).replace('e', ' × 10^') : new Intl.NumberFormat('es-PE', {maximumSignificantDigits:6}).format(v);
};

export function lorentz(q, mass, electric, magnetic, velocity) {
  if (![q, mass].every(finiteInput) || ![electric, magnetic, velocity].every(vectorValid)) return {error:'Completa carga, masa y vectores con números finitos.'};
  if (Number(mass) <= 0) return {error:'La masa debe ser mayor que cero.'};
  const e = numbers(electric), b = numbers(magnetic), v = numbers(velocity), charge = Number(q);
  const vxB = cross(v, b);
  const electricForce = e.map(x => charge*x), magneticForce = vxB.map(x => charge*x);
  const force = electricForce.map((x,i) => x+magneticForce[i]);
  const acceleration = force.map(x => x/Number(mass));
  if (![...electricForce,...magneticForce,...force,...acceleration].every(Number.isFinite)) return {error:'La fuerza o aceleración excede el rango numérico.'};
  // Condición del selector: campos no nulos perpendiculares, v perpendicular
  // a B y cancelación de E + v×B. No basta igualar magnitudes E/B.
  const residual = e.map((x,i) => x+vxB[i]), en=norm(e), bn=norm(b), vn=norm(v);
  const crossed = en>0 && bn>0 && Math.abs(dot(e,b))<=1e-10*en*bn;
  const selector = charge!==0 && crossed && vn>0 && Math.abs(dot(v,b))<=1e-10*vn*bn && norm(residual)<=1e-9*Math.max(en,norm(vxB));
  const vParallel = bn>0 ? dot(v,b)/bn : 0;
  const vPerpendicular = bn>0 ? norm(cross(v,b))/bn : 0;
  const radius = en===0 && bn>0 && charge!==0 ? Number(mass)*vPerpendicular/(Math.abs(charge)*bn) : null;
  return {electricForce,magneticForce,force,acceleration,vxB,selector,selectorSpeed:selector?en/bn:null,radius:Number.isFinite(radius)?radius:null,vParallel,vPerpendicular};
}
