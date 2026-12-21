import test from "node:test";
import assert from "node:assert/strict";
import { clean, raw } from "./strokes.ts";

test("straightens a shaky line without changing its endpoints",()=>{
 const p=Array.from({length:101},(_,i)=>[i,20+Math.sin(i*Math.PI/2)]);
 assert.equal(clean(p,55,true),"M0,20 L100,20");
 assert.equal(clean(p,0,false),raw(p));
});
test("fits an uneven oval once, preserving loops traced twice",()=>{
 const p=Array.from({length:101},(_,i)=>{
 const a=i*Math.PI/50;
 return [100+70*Math.cos(a)+Math.sin(a*9),90+40*Math.sin(a)];
 });
 assert.match(clean(p,55,true),/ A.* A.* Z$/);
 assert.doesNotMatch(clean([...p,...p],55,true),/ A/);
});
test("recognizes a nearly closed box but leaves an open one alone",()=>{
 const box=[[0,0],[80,1],[79,60],[1,59],[0,4]];
 assert.equal(clean(box,55,true),"M0,0 H80 V60 H0 Z");
 assert.doesNotMatch(clean(box.slice(0,-1),55,true),/ Z/);
 assert.doesNotMatch(clean(box,55,false),/ Z/);
});
test("retains dots and curves without invalid coordinates",()=>{
 assert.equal(clean([[1,2]],55,true),"M1,2 l0.01 0");
 const curve=clean([[0,0],[20,30],[40,40],[60,30],[80,0]],55,true);
 assert.match(curve,/ C/);
 assert.doesNotMatch(curve,/NaN|Infinity/);
});
