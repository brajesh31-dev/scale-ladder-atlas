import assert from "node:assert/strict";
import test from "node:test";
import {units,initial,normalize,convert,coordinate,commit,undo} from "../site/model.mjs";
function oracle(amount,exp){
 const [a,b=""]=amount.split(".");
 let n=BigInt(a+b),d=10n**BigInt(b.length);
 if(exp>0)n*=10n**BigInt(exp);else d*=10n**BigInt(-exp);
 let out=String(n/d),r=n%d;
 if(r){out+=".";while(r){r*=10n;out+=String(r/d);r%=d;}}
 return out;
}
test("Every prefix pair with exact independent long division",()=>{
 const samples=["0","0.000001","0.004","1.25","999999.999999","123456.789012","100000","1.000000"];
 assert.equal(units.length,25);
 let cases=0;
 for(const from of units)for(const to of units)for(const amount of samples){
  const exp=from.exponent-to.exponent;
  assert.deepEqual(convert({amount,from:from.symbol,to:to.symbol}),
   {decimal:oracle(amount,exp),shift:exp});
  cases++;
 }
 assert.equal(cases,5000);
});
test("Exponents, symbols, coordinates and invalid input",()=>{
 const exponents=[-30,-27,-24,-21,-18,-15,-12,-9,-6,-3,-2,-1,0,1,2,3,6,9,12,15,18,21,24,27,30];
 const symbols="q r y z a f p n μ m c d BASE da h k M G T P E Z Y R Q".split(" ");
 units.forEach((u,i)=>{
  assert.equal(u.exponent,exponents[i]);
  assert.equal(u.symbol,symbols[i]==="BASE"?"":symbols[i]);
  assert.equal(coordinate(u.symbol),30+10*(exponents[i]+30));
 });
 for(const a of ["","-1","1e3","01","1.","1.1234567","1000000","NaN"])
  assert.throws(()=>normalize(a),RangeError);
 assert.throws(()=>convert({amount:"1",from:"µ",to:""}),RangeError);
});
test("History only changes on valid distinct application",()=>{
 let applied={...initial},history=[];
 const draft={amount:"0.004",from:"",to:"μ"};
 assert.equal(convert(draft).decimal,"4000");
 ({applied,history}=commit(applied,draft,history));
 assert.equal(history.length,1);
 ({applied,history}=commit(applied,draft,history));
 assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));
 assert.deepEqual(applied,initial);assert.deepEqual(history,[]);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{...initial,amount:String(i)},history));
 assert.equal(history.length,32);
});
