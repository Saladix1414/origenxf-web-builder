import test from "node:test";
import assert from "node:assert/strict";
import { createFallbackBrief, createDesignTokens, createWebsiteProjectFromBrief, createWebsitePage, updateWebsitePageSeo, getWebsiteHomePage } from "../../src/WebsitesBuilderModel.ts";
import { createWebsiteExport } from "../../src/websites-builder/LocalWebToolsModel.ts";
import { parseWebsiteExport } from "../../src/websites-builder/ProjectImport.ts";

test("canonical export imports pages, SEO, styles and sections without publishing authority",()=>{
  const brief=createFallbackBrief("Sitio arquitectura","web","Soft Precision");
  let p=createWebsiteProjectFromBrief(brief,createDesignTokens(brief.designLanguage));
  p=createWebsitePage(p,"Contacto");
  p=updateWebsitePageSeo(p,getWebsiteHomePage(p).id,{ title:"Arquitectura" });
  const imported=parseWebsiteExport(JSON.stringify(createWebsiteExport(p,[])));
  assert.deepEqual(imported.pages,JSON.parse(JSON.stringify(p.pages)));assert.deepEqual(imported.designTokens,p.designTokens);
  assert.equal(imported.governance.publishing,"preview-only");assert.equal(imported.status,"draft");
});
test("malformed, duplicate pages and external media are rejected",()=>{
  assert.throws(()=>parseWebsiteExport("{}"));
  const brief=createFallbackBrief("Sitio arquitectura","web","Soft Precision");
  const p=createWebsiteProjectFromBrief(brief,createDesignTokens(brief.designLanguage));
  assert.throws(()=>parseWebsiteExport(JSON.stringify(createWebsiteExport({...p,pages:[...p.pages,...p.pages]},[]))));
  assert.throws(()=>parseWebsiteExport(JSON.stringify(createWebsiteExport({...p,faviconDataUrl:"https://example.com/icon.png"},[]))));
});
