import test from "node:test";
import assert from "node:assert/strict";
import { createLocalProposal } from "../../src/websites-builder/LocalProposal.ts";
import { getComponentContent, resolveSiteProfile, COMPONENT_PRESETS } from "../../src/websites-builder/ComponentEngine.ts";
import { createWebsiteProjectFromBrief, updateWebsiteProjectFromCanvas, websiteProjectToCanvasBlocks } from "../../src/WebsitesBuilderModel.ts";
import { createWebsiteExport, createWebsitePageHtml, createWebsiteProjectPreviewHtml } from "../../src/websites-builder/LocalWebToolsModel.ts";
import { parseWebsiteExport } from "../../src/websites-builder/ProjectImport.ts";

test("profiles use distinct deterministic recipes, with manual override", ()=>{
  const cases = [["Tienda de ropa","catalog","Catálogo"],["Restaurante","restaurant","Menú"],["Portfolio","portfolio","Proyectos"],["Servicios de arquitectura","services","Servicios"],["Comunidad","generic","Sobre la marca"]] as const;
  for (const [prompt,profile,label] of cases) {
    const proposal=createLocalProposal(prompt,"web","Soft Precision");
    assert.equal(proposal.profile,profile);
    assert.ok(proposal.blocks.some(block=>block.label===label));
    assert.equal(new Set(proposal.blocks.map(block=>block.id)).size,proposal.blocks.length);
    assert.deepEqual(proposal,createLocalProposal(prompt,"web","Soft Precision"));
  }
  assert.equal(resolveSiteProfile("Tienda","portfolio"),"portfolio");
});
test("landing omits site footer and uses user-provided items without invented prices",()=>{
  const proposal=createLocalProposal("Marca: Sur; Oferta: Tienda; Elementos: Mochila | Lona || Campera | Algodón; CTA: Consultar","landing","Soft Precision");
  assert.ok(!proposal.blocks.some(block=>block.type==="footer"));
  const block=proposal.blocks.find(block=>block.type==="products")!;
  assert.deepEqual(getComponentContent(block),{kind:"grid",title:"Catálogo",items:[{title:"Mochila",description:"Lona"},{title:"Campera",description:"Algodón"}]});
  assert.equal(proposal.blocks.find(block=>block.type==="button")?.text,"Consultar");
});
test("presets are unique; legacy multiline content remains plain",()=>{
  assert.equal(new Set(COMPONENT_PRESETS.map(p=>p.id)).size,9);
  assert.deepEqual(getComponentContent({type:"features",text:"Uno\nDos"}),{kind:"plain",text:"Uno\nDos"});
  assert.deepEqual(getComponentContent({type:"hero",text:"Hola\n\nMundo"}),{kind:"hero",title:"Hola",description:"Mundo"});
});
test("component data survives canonical JSON roundtrip and both HTML exports escape content",()=>{
  const proposal=createLocalProposal("Marca: Sur; Oferta: Tienda; Elementos: <script> | <b>texto</b>","web","Soft Precision");
  const project=updateWebsiteProjectFromCanvas(createWebsiteProjectFromBrief(proposal.brief,proposal.tokens),proposal.blocks);
  const blocks=websiteProjectToCanvasBlocks(project);
  const restored=parseWebsiteExport(JSON.stringify(createWebsiteExport(project,blocks)));
  assert.deepEqual(websiteProjectToCanvasBlocks(restored).map(x=>x.text),proposal.blocks.map(x=>x.text));
  for(const html of [createWebsitePageHtml(project,project.pages[0].id,blocks).html,createWebsiteProjectPreviewHtml(project).html]){
    assert.ok(html.includes("ox-component-grid"));
    assert.ok(html.includes("&lt;script&gt;"));
    assert.ok(html.includes("&lt;b&gt;texto&lt;/b&gt;"));
  }
});
