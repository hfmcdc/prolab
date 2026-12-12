export type Row=Record<string,string>;
const n=(s?:string)=>(s??"").trim()===""?NaN:Number(s);
// Each function maps one observation row + constants to a result, or null if inputs are incomplete/invalid.
export const calc:Record<string,(r:Row,c:Row)=>number|null>={
 meterbridge:(r,c)=>{const R=n(r.R),l=n(r.l);return isFinite(R)&&isFinite(l)&&l>0&&l<100?R*(100-l)/l:null},
 // 2KMnO4 + 5H2C2O4 + 3H2SO4 -> K2SO4 + 2MnSO4 + 10CO2 + 8H2O  =>  M_p = 2*M_ox*V_ox/(5*V_p)
 titration:(r,c)=>{const v=n(r.vp);const m=2*n(c.mox)*n(c.vox)/(5*v);return isFinite(m)&&v>0?m:null},
 resistivity:(r,c)=>{const V=n(r.V),I=n(r.I),L=n(c.L)/100,dd=n(c.d)/1000;const v=(V/I)*Math.PI*dd*dd/4/L;return isFinite(v)&&I>0&&L>0?v:null},
 focal:(r)=>{const u=n(r.u),v=n(r.v);const f=u*v/(u+v);return isFinite(f)&&u>0&&v>0?f:null},
 mohr:(r,c)=>{const v=n(r.vp);const m=n(c.mf)*n(c.vf)/(5*v);return isFinite(m)&&v>0?m:null},
 inverse:(r)=>{const t=n(r.t);return isFinite(t)&&t>0?1/t:null},
 enthalpy:(r,c)=>{const dT=n(r.tf)-n(r.ti);const v=-(n(c.m)*n(c.cp)*dT)/n(c.n)/1000;return isFinite(v)&&n(c.n)>0?v:null},
 nernst:(r)=>{const z=n(r.zn),u=n(r.cu);const e=1.10-(0.0591/2)*Math.log10(z/u);return isFinite(e)&&z>0&&u>0?e:null},
 rf:(r)=>{const a=n(r.ds),b=n(r.df);const v=a/b;return isFinite(v)&&b>0&&a>=0?v:null}};
