import { briefToBuilderBlocks, type WebsitesBuilderBrief, type WebDesignTokens, type WebCanvasBlockSeed } from "../WebsitesBuilderModel.ts";

export const SITE_PROFILES = {
  auto: "Automático por rubro",
  generic: "Web general",
  services: "Servicios profesionales",
  catalog: "Catálogo / tienda",
  portfolio: "Portfolio",
  restaurant: "Gastronomía",
} as const;
export type SiteProfile = keyof typeof SITE_PROFILES;
export type ConcreteProfile = Exclude<SiteProfile, "auto">;

export function resolveSiteProfile(text: string, selected: SiteProfile): ConcreteProfile {
  if (selected !== "auto") return selected;
  const normalized = text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  if (/\b(restaurante|restaurant|cafe|cafeteria|gastronomia|menu|pizzeria|comida|panaderia)\b/.test(normalized)) return "restaurant";
  if (/\b(portfolio|portafolio|fotografia|fotografo|artista|disenador|proyectos creativos)\b/.test(normalized)) return "portfolio";
  if (/\b(tienda|catalogo|ecommerce|shop|productos|ropa|indumentaria)\b/.test(normalized)) return "catalog";
  if (/\b(servicios?|consultoria|consultor|arquitectura|clinica|estudio|agencia|profesional)\b/.test(normalized)) return "services";
  return "generic";
}

type BlockPreset = { id: string; type: "features" | "products" | "text"; label: string; text: string };
export const COMPONENT_PRESETS: readonly BlockPreset[] = [
  {id:"services",type:"features",label:"Servicios",text:"Nuestros servicios\nServicio 1 | Describí el servicio\nServicio 2 | Describí el servicio\nServicio 3 | Describí el servicio"},
  {id:"catalog",type:"products",label:"Catálogo",text:"Catálogo\nProducto 1 | Añadí nombre y detalles\nProducto 2 | Añadí nombre y detalles\nProducto 3 | Añadí nombre y detalles"},
  {id:"portfolio",type:"products",label:"Proyectos",text:"Proyectos\nProyecto 1 | Describí tu trabajo\nProyecto 2 | Describí tu trabajo"},
  {id:"menu",type:"products",label:"Menú",text:"Nuestro menú\nPlato 1 | Añadí ingredientes y precio\nPlato 2 | Añadí ingredientes y precio\nPlato 3 | Añadí ingredientes y precio"},
  {id:"process",type:"features",label:"Proceso",text:"Cómo funciona\nPaso 1 | Describí el primer paso\nPaso 2 | Describí el siguiente paso\nPaso 3 | Describí el último paso"},
  {id:"faq",type:"features",label:"Preguntas frecuentes",text:"Preguntas frecuentes\n¿Qué ofrecen? | Escribí tu respuesta\n¿Cómo contactarlos? | Escribí tu respuesta"},
  {id:"contact",type:"text",label:"Contacto",text:"Contacto\nAñadí tu correo, teléfono o dirección."},
  {id:"about",type:"text",label:"Sobre la marca",text:"Sobre nosotros\nContá la historia de tu marca."},
  {id:"hours",type:"text",label:"Horarios y ubicación",text:"Horarios y ubicación\nAñadí tus horarios y dirección."},
];

export function composeWebsiteBlocks(brief: WebsitesBuilderBrief, tokens: WebDesignTokens, profile: ConcreteProfile, entries: string[] = []): WebCanvasBlockSeed[] {
  const [hero, value, , cta] = briefToBuilderBlocks(brief, tokens);
  const recipes: Record<ConcreteProfile, string[]> = {
    generic: ["about", "faq"],
    services: ["services", "process", "faq"],
    catalog: ["catalog", "faq"],
    portfolio: ["portfolio", "about"],
    restaurant: ["menu", "hours"],
  };
  function preset(id: string): WebCanvasBlockSeed {
    const item = COMPONENT_PRESETS.find(p => p.id === id)!;
    return {id:"component-"+id,type:item.type,label:item.label,text:item.text,background:tokens.surface,color:tokens.foreground,fontSize:24,padding:32,align:"left",width:100,borderRadius:tokens.radius};
  }
  const sections = recipes[profile].map(preset);
  if (entries.length) {
    const firstGrid = sections.find(block => block.type === "features" || block.type === "products");
    if (firstGrid && profile !== "generic") {
      firstGrid.text = firstGrid.label + "\n" + entries.join("\n");
    } else {
      sections.unshift({...value,id:"component-details",type:"features",label:"Detalles",text:"Detalles\n"+entries.join("\n")});
    }
  }
  return [
    {...hero, padding:48, borderRadius:tokens.radius},
    {...value,label:"Propuesta de valor",type:"text",padding:32},
    ...sections,
    {...cta,padding:24},
    ...(brief.kind === "web" ? [preset("contact"), {id:"component-footer",type:"footer" as const,label:"Pie de página",text:brief.projectName,background:tokens.foreground,color:tokens.background,fontSize:15,padding:24,align:"center" as const,width:100}] : []),
  ];
}

export type ComponentContent = { kind:"plain"; text:string } | {kind:"hero"; title:string; description:string} | {kind:"grid"; title:string; items:{title:string; description:string}[]};
export function getComponentContent(block: Pick<WebCanvasBlockSeed,"type"|"text">): ComponentContent {
  if (block.type === "hero") {
    const [title, ...rest] = block.text.split(/\r?\n\s*\r?\n/);
    if (rest.length && title.trim() && rest.join("\n\n").trim()) return {kind:"hero",title:title.trim(),description:rest.join("\n\n").trim()};
  }
  if (block.type === "features" || block.type === "products") {
    const [title,...lines] = block.text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
    if (title && lines.length && lines.every(line => line.indexOf("|") > 0 && line.slice(line.indexOf("|")+1).trim())) {
      return {kind:"grid",title,items:lines.map(line=>({title:line.slice(0,line.indexOf("|")).trim(),description:line.slice(line.indexOf("|")+1).trim()}))};
    }
  }
  return {kind:"plain",text:block.text};
}

// One style vocabulary for the canvas, live preview and exported HTML.
export const COMPONENT_CSS = ".ox-component-title{font:inherit;font-weight:750;line-height:1.12;margin:0 0 .65em;overflow-wrap:anywhere}.ox-component-description{font-size:.58em;line-height:1.55;margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.ox-component-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));gap:12px;text-align:left;white-space:normal}.ox-component-card{min-width:0;padding:16px;border:1px solid currentColor;border-radius:12px;overflow-wrap:anywhere}.ox-component-card h3{font:inherit;font-size:.72em;font-weight:700;margin:0 0 8px}.ox-component-card p{font-size:.58em;line-height:1.45;margin:0;white-space:pre-wrap}";
