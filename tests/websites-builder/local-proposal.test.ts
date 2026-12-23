import test from "node:test";
import assert from "node:assert/strict";
import {createLocalProposal} from "../../src/websites-builder/LocalProposal.ts";
test("local generator respects explicit brand, offer, audience, headline and CTA",()=>{
 const result=createLocalProposal("Marca: Estudio Sur; Oferta: Arquitectura; Público: Familias; Título: Tu nuevo hogar; CTA: Consultar","landing","Soft Precision");
 assert.equal(result.brief.projectName,"Estudio Sur");assert.equal(result.brief.offer,"Arquitectura");
 assert.equal(result.brief.audience,"Familias");assert.equal(result.brief.headline,"Tu nuevo hogar");assert.equal(result.brief.primaryCta,"Consultar");
 assert.equal(result.brief.proof,"Por definir");assert.equal(result.source,"DIRECT");
});
test("local generation is deterministic and rejects blank input",()=>{
 assert.deepEqual(createLocalProposal("Portfolio","web","Data Native"),createLocalProposal("Portfolio","web","Data Native"));
 assert.throws(()=>createLocalProposal(" ","web","Data Native"));
});
