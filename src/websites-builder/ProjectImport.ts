import { WEB_DESIGN_LANGUAGES, type WebsiteProject } from "../WebsitesBuilderModel.ts";

const obj = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const str = (value: unknown): value is string => typeof value === "string" && value.length <= 20000;
const color = (value: unknown) => typeof value === "string" && /^#[\da-f]{6}$/i.test(value);
const image = (value: unknown) => value === undefined || (typeof value === "string" && value.length <= 8_000_000 && /^data:image\/(?:png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/]+=*$/.test(value));
const unique = (values: string[]) => new Set(values).size === values.length;
const fail = (): never => { throw new Error("El archivo no es compatible con el proyecto OriginX v1."); };

export function parseWebsiteExport(raw: string): WebsiteProject {
  if (raw.length > 12_000_000) throw new Error("Archivo demasiado grande (máximo 12 MB).");
  const envelope: unknown = JSON.parse(raw);
  if (!obj(envelope) || envelope.format !== "digitalboost-websites-builder" || envelope.schemaVersion !== 1 || !obj(envelope.project)) return fail();
  const p = envelope.project;
  if (p.schemaVersion !== 1 || !str(p.id) || !str(p.name) || !["web","landing"].includes(String(p.kind)) ||
    !obj(p.brief) || !obj(p.designTokens) || !Array.isArray(p.pages) || p.pages.length < 1 || p.pages.length > 100 || !image(p.faviconDataUrl)) return fail();
  const b=p.brief, t=p.designTokens;
  if (b.kind!==p.kind || !WEB_DESIGN_LANGUAGES.includes(b.designLanguage as never) ||
    !["projectName","audience","offer","goal","tone","headline","subheadline","primaryCta","proof"].every(k=>str(b[k])) ||
    !["background","surface","foreground","muted","accent","accentForeground","border"].every(k=>color(t[k])) ||
    ![t.radius,t.container].every(n=>typeof n==="number" && Number.isFinite(n) && n>=0 && n<=5000)) return fail();
  const ids:string[]=[], slugs:string[]=[];
  for (const a of p.pages) {
    if (!obj(a) || !str(a.id) || !str(a.slug) || !/^\/(?:[a-z0-9-]+)?$/.test(a.slug) ||
      ![a.name,a.title,a.description].every(str) || !obj(a.seo) || !str(a.seo.title) || !str(a.seo.description) ||
      typeof a.seo.indexable!=="boolean" || !Array.isArray(a.sections) || a.sections.length>500) return fail();
    ids.push(a.id); slugs.push(a.slug);
    const sectionIds:string[]=[];
    for (const s of a.sections) {
      if (!obj(s) || !str(s.id) || !str(s.name) || !["hero","text","image","button","products","features","banner","footer"].includes(String(s.type)) ||
        typeof s.hidden!=="boolean" || !obj(s.settings) || !Array.isArray(s.components) || s.components.length!==1) return fail();
      sectionIds.push(s.id);
      const c=s.components[0], settings=s.settings;
      if (!obj(c) || !str(c.id) || !str(c.name) || !obj(c.content) || !str(c.content.text) || !image(c.content.mediaDataUrl) || !image(settings.mediaDataUrl)) return fail();
      for (const key of ["background","color","borderColor"]) if (settings[key]!==undefined && !color(settings[key])) return fail();
      for (const key of ["fontSize","padding","width","minHeight","offsetX","offsetY","paddingX","paddingY","borderWidth","borderRadius"]) {
        const v=settings[key]; if (v!==undefined && (typeof v!=="number" || !Number.isFinite(v) || Math.abs(v)>10000)) return fail();
      }
    }
    if (!unique(sectionIds)) return fail();
  }
  if (!unique(ids)||!unique(slugs)||!slugs.includes("/")) return fail();
  // Imported content is a draft, never authority to publish or invoke services.
  return {...p, status:"draft", data:{state:"EMPTY",sources:[]}, governance:{authority:"proposal-only",execution:"user-approved",publishing:"preview-only"}} as unknown as WebsiteProject;
}
