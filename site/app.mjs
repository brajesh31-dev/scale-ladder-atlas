import {units,initial,presets,find,convert,coordinate,commit,undo,equal} from "./model.mjs";
const $=id=>document.getElementById(id);
const svgNS="http://www.w3.org/2000/svg";
const text=(id,value)=>{$(id).textContent=value};
const unit=symbol=>symbol+"m";
let applied={...initial},draft={...initial},history=[];
for(const u of units){
 for(const name of ["from","to"]){
  const option=document.createElement("option");
  option.value=u.symbol;
  option.textContent=u.name+" · "+unit(u.symbol)+" · 10^"+u.exponent;
  $(name).append(option);
 }
 const row=document.createElement("tr");
 for(const value of [u.name,unit(u.symbol),"10^"+u.exponent]){
  const cell=document.createElement("td");
  cell.textContent=value;
  row.append(cell);
 }
 $("rows").append(row);
}
for(let exp=-30;exp<=30;exp+=3){
 const x=30+10*(exp+30);
 const tick=document.createElementNS(svgNS,"line");
 for(const [k,v] of Object.entries({x1:x,x2:x,y1:65,y2:86}))tick.setAttribute(k,v);
 $("ticks").append(tick);
 if(exp%15===0){
  const label=document.createElementNS(svgNS,"text");
  label.setAttribute("x",x);label.setAttribute("y",55);
  label.setAttribute("text-anchor","middle");
  label.textContent=exp;
  $("ticks").append(label);
 }
}
presets.forEach((preset,i)=>{
 const b=document.createElement("button");
 b.id="preset-"+i;
 b.textContent=preset.amount+" "+unit(preset.from)+" → "+unit(preset.to);
 b.addEventListener("click",()=>{draft={...preset};sync();render("Preset drafted");});
 $("presets").append(b);
});
function sync(){
 for(const field of ["amount","from","to"])$(field).value=draft[field];
}
function plot(id,symbol){
 const x=coordinate(symbol);
 for(const attr of ["x1","x2"])$(id+"-mark").setAttribute(attr,x);
 $(id+"-dot").setAttribute("cx",x);
}
function receipt(prefix,state){
 const r=convert(state);
 text(prefix+"result",r.decimal+" "+unit(state.to));
 text(prefix+"shift","Power shift: "+r.shift);
}
function render(message){
 receipt("",applied);
 plot("from",draft.from);plot("to",draft.to);
 text("marker-legend","Source "+unit(draft.from)+" (10^"+find(draft.from).exponent+
  "); target "+unit(draft.to)+" (10^"+find(draft.to).exponent+")");
 try{
  receipt("draft-",draft);
  $("apply").disabled=equal(applied,draft);
  text("status",message);
 }catch(e){
  text("draft-result","Invalid decimal");text("draft-shift","Check amount format");
  $("apply").disabled=true;text("status",e.message);
 }
 $("undo").disabled=history.length===0;
 text("history",history.length);
}
for(const field of ["amount","from","to"]){
 $(field).addEventListener("input",()=>{draft[field]=$(field).value;render("Draft updated");});
}
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));render("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft={...applied};sync();render("Undone");
});
$("reset").addEventListener("click",()=>{
 applied={...initial};draft={...initial};history=[];sync();render("Reset");
});
sync();render("Ready");
