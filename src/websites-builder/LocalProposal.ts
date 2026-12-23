import { composeWebsiteBlocks, resolveSiteProfile, type SiteProfile } from "./ComponentEngine.ts";
import { createDesignTokens, createFallbackBrief, type WebsitesBuilderKind, type WebDesignLanguage } from "../WebsitesBuilderModel.ts";
// Original, deterministic site brief generator. Structured inputs take precedence.
// It intentionally does not invent brand details or testimonials.
export function createLocalProposal(prompt:string,kind:WebsitesBuilderKind,language:WebDesignLanguage,selected:SiteProfile="auto"){
  const clean=prompt.trim();
  if(!clean||clean.length>6000)throw Error("Escribí la intención del sitio (máximo 6000 caracteres).");
  const brief=createFallbackBrief(clean,kind,language);
  const fields=new Map<string,string>();
  const aliases:Record<string,string>={marca:"name",nombre:"name",oferta:"offer",publico:"audience",audiencia:"audience",objetivo:"goal",titulo:"headline",descripcion:"subheadline",cta:"cta",tono:"tone",elementos:"entries"};
  for(const fragment of clean.split(/[;\n]/)){
    const match=fragment.trim().match(/^([\p{L}]+)\s*:\s*(.+)$/u);
    if(!match)continue;
    const key=aliases[match[1].normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase()];
    if(key)fields.set(key,match[2].trim());
  }
  if(fields.size){
    brief.projectName=fields.get("name")||brief.projectName;
    brief.offer=fields.get("offer")||"Propuesta de valor por definir";
    brief.audience=fields.get("audience")||brief.audience;
    brief.goal=fields.get("goal")||brief.goal;
    brief.headline=fields.get("headline")||fields.get("name")||fields.get("offer")||"Tu próximo sitio";
    brief.subheadline=fields.get("subheadline")||fields.get("offer")||"Descripción por definir";
    brief.primaryCta=fields.get("cta")||brief.primaryCta;
    brief.tone=fields.get("tone")||brief.tone;
  }
  const tokens=createDesignTokens(language);
  const profile=resolveSiteProfile(fields.size ? brief.projectName+" "+brief.offer : clean,selected);
  const entries=(fields.get("entries")||"").split(/\s*\|\|\s*/).map(item=>item.trim()).filter(item=>item.indexOf("|")>0 && item.slice(item.indexOf("|")+1).trim()).slice(0,24);
  return {brief,tokens,profile,blocks:composeWebsiteBlocks(brief,tokens,profile,entries),source:"DIRECT" as const};
}
