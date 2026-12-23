import test from "node:test";
import assert from "node:assert/strict";
import { applyOperatorPlan,directOperatorPlan,getOperatorContext,validateOperatorPlan,validateOperatorContext } from "../../src/websites-builder/OperatorModel.ts";
import type {WebCanvasBlockSeed} from "../../src/WebsitesBuilderModel.ts";
const block:WebCanvasBlockSeed={id:"a",type:"hero",label:"Hero",text:"original",background:"#ffffff",color:"#111111",fontSize:20,padding:30,align:"left",width:100,mediaDataUrl:"data:image/png;base64,AAAA"};
const context=getOperatorContext("home","a",[block]);
test("context excludes embedded media",()=>{assert.equal("mediaDataUrl" in context.blocks[0],false);assert.deepEqual(validateOperatorContext(context),context);});
test("direct creates reviewable edits, no mutations until apply",()=>{
 const plan=directOperatorPlan("texto: Nuevo",context); assert.equal(block.text,"original");
 const next=applyOperatorPlan([block],context,plan,()=> "new");assert.equal(next[0].text,"Nuevo");assert.equal(next[0].mediaDataUrl,block.mediaDataUrl);assert.equal(block.text,"original");
});
test("padding updates both effective axes",()=>{const next=applyOperatorPlan([block],context,directOperatorPlan("padding 80",context),()=>"a2");assert.equal(next[0].paddingX,80);assert.equal(next[0].paddingY,80);});
test("direct creates section without replacing existing blocks",()=>{const next=applyOperatorPlan([block],context,directOperatorPlan("agregá sección: Hola",context),()=>"new");assert.equal(next.length,2);assert.deepEqual(next[0],block);assert.equal(next[1].text,"Hola");});
test("stale plans and invalid targets/operations rejected",()=>{
 assert.throws(()=>applyOperatorPlan([{...block,text:"edited"}],context,directOperatorPlan("texto: H",context),()=>"z"));
 assert.throws(()=>validateOperatorPlan({operations:[{kind:"text",id:"other",value:"test"}]},context));
 assert.throws(()=>validateOperatorPlan({operations:[{kind:"background",id:"a",value:"url(https://bad.example)"}]},context));
 assert.throws(()=>validateOperatorPlan({operations:[{kind:"execute",id:"a",value:"script"}]},context));
 assert.throws(()=>directOperatorPlan("padding 999",context));
});
test("local operator supports named colors and multi-change review",()=>{
 const plan=directOperatorPlan("cambiá el fondo a azul\nalinear centro",context);
 const next=applyOperatorPlan([block],context,plan,()=>"new");
 assert.equal(plan.operations.length,2);assert.equal(next[0].background,"#2563eb");assert.equal(next[0].align,"center");
 assert.equal(block.background,"#ffffff");
});
test("multi-change plan never partially applies invalid commands",()=>{assert.throws(()=>directOperatorPlan("fondo rojo\npadding 999",context));});
