export type Row=Record<string,string>;
const n=(s?:string)=>(s??"").trim()===""?NaN:Number(s);
// Each function maps one observation row + constants to a result, or null if inputs are incomplete/invalid.
export const calc:Record<string,(r:Row,c:Row)=>number|null>={
 meterbridge:(r,c)=>{const R=n(r.R),l=n(r.l);return isFinite(R)&&isFinite(l)&&l>0&&l<100?R*(100-l)/l:null},
 // 2KMnO4 + 5H2C2O4 + 3H2SO4 -> K2SO4 + 2MnSO4 + 10CO2 + 8H2O  =>  M_p = 2*M_ox*V_ox/(5*V_p)
 titration:(r,c)=>{const v=n(r.vp);const m=2*n(c.mox)*n(c.vox)/(5*v);return isFinite(m)&&v>0?m:null},
 resistivity:(r,c)=>{const V=n(r.V),I=n(r.I),L=n(c.L)/100,dd=n(c.d)/1000;const v=(V/I)*Math.PI*dd*dd/4/L;return isFinite(v)&&I>0&&L>0?v:null},
 focal:(r)=>{const u=n(r.u),v=n(r.v);const f=u*v/(u+v);return isFinite(f)&&u>0&&v>0?f:null}};
