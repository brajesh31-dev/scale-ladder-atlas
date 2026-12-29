export const units=[
 ["q",-30,"quecto"],["r",-27,"ronto"],["y",-24,"yocto"],["z",-21,"zepto"],
 ["a",-18,"atto"],["f",-15,"femto"],["p",-12,"pico"],["n",-9,"nano"],
 ["μ",-6,"micro"],["m",-3,"milli"],["c",-2,"centi"],["d",-1,"deci"],
 ["",0,"base"],["da",1,"deka"],["h",2,"hecto"],["k",3,"kilo"],
 ["M",6,"mega"],["G",9,"giga"],["T",12,"tera"],["P",15,"peta"],
 ["E",18,"exa"],["Z",21,"zetta"],["Y",24,"yotta"],["R",27,"ronna"],
 ["Q",30,"quetta"]
].map(([symbol,exponent,name])=>({symbol,exponent,name}));
export const initial={amount:"1.25",from:"k",to:"m"};
export const presets=[
 initial,{amount:"0.004",from:"",to:"μ"},{amount:"0",from:"Q",to:"q"},
 {amount:"123456.789012",from:"q",to:"Q"}
];
export function find(symbol){
 const unit=units.find(u=>u.symbol===symbol);
 if(!unit)throw new RangeError("Unknown unit");
 return unit;
}
export function normalize(amount){
 if(typeof amount!=="string"||!/^(?:0|[1-9]\d{0,5})(?:\.\d{1,6})?$/.test(amount))
  throw new RangeError("Enter 0–999999.999999, up to six decimal places");
 const [a,b=""]=amount.split(".");
 const digits=BigInt(a+b);
 return {digits,places:b.length};
}
export function convert(state){
 const {digits,places}=normalize(state.amount);
 const shift=find(state.from).exponent-find(state.to).exponent;
 if(digits===0n)return {decimal:"0",shift};
 const position=shift-places;
 let raw=digits.toString();
 if(position>=0)return {decimal:raw+"0".repeat(position),shift};
 const pad=-position;
 raw=raw.padStart(pad+1,"0");
 return {decimal:(raw.slice(0,-pad)+"."+raw.slice(-pad)).replace(/0+$/,"")
  .replace(/\.$/,""),shift};
}
export const coordinate=symbol=>30+10*(find(symbol).exponent+30);
export const equal=(a,b)=>a.amount===b.amount&&a.from===b.from&&a.to===b.to;
export function commit(applied,draft,history){
 convert(draft);
 return equal(applied,draft)?{applied,history}:
  {applied:{...draft},history:[...history,applied].slice(-32)};
}
export function undo(applied,history){
 return history.length?{applied:history.at(-1),history:history.slice(0,-1)}:
  {applied,history};
}
