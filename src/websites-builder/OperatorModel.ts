import type { WebCanvasBlockSeed } from "../WebsitesBuilderModel.ts";

export type OperatorBlock = Pick<WebCanvasBlockSeed,"id"|"type"|"label"|"text"|"background"|"color"|"padding"|"align">;
export type OperatorContext = { pageId:string; selectedId:string|null; blocks:OperatorBlock[] };
export type OperatorOperation =
  | {kind:"text"; id:string; value:string}
  | {kind:"background"|"color"; id:string; value:string}
  | {kind:"padding"; id:string; value:number}
  | {kind:"align"; id:string; value:"left"|"center"|"right"}
  | {kind:"add"; label:string; text:string; type:"text"|"features"|"banner"|"footer"|"button"};
export type OperatorPlan = { operations:OperatorOperation[] };
const isRecord=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const hex=(x:unknown):x is string=>typeof x==="string"&&/^#[0-9a-f]{6}$/i.test(x);
const bounded=(x:unknown,max:number):x is string=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
const TYPES=["hero","text","image","button","products","features","banner","footer"];
const ADDS=["text","features","banner","footer","button"];

export function getOperatorContext(pageId:string,selectedId:string|null,blocks:WebCanvasBlockSeed[]):OperatorContext {
  // Explicit allowlist: no images, external URLs, secrets, or unrelated pages.
  return {pageId,selectedId,blocks:blocks.map(({id,type,label,text,background,color,padding,align})=>({id,type,label,text,background,color,padding,align}))};
}
export function validateOperatorContext(input:unknown):OperatorContext {
  if(!isRecord(input)||!bounded(input.pageId,200)||!Array.isArray(input.blocks)||input.blocks.length>50) throw Error("Contexto inválido (máximo 50 secciones).");
  const blocks:OperatorBlock[]=input.blocks.map(b=>{
    if(!isRecord(b)||!bounded(b.id,200)||!TYPES.includes(String(b.type))||!bounded(b.label,200)||typeof b.text!=="string"||b.text.length>2000||
      !hex(b.background)||!hex(b.color)||typeof b.padding!=="number"||!Number.isFinite(b.padding)||!["left","center","right"].includes(String(b.align))) throw Error("Sección inválida.");
    return {id:b.id,type:b.type as OperatorBlock["type"],label:b.label,text:b.text,background:b.background,color:b.color,padding:b.padding,align:b.align as OperatorBlock["align"]};
  });
  if(new Set(blocks.map(b=>b.id)).size!==blocks.length) throw Error("IDs duplicados.");
  const selectedId=typeof input.selectedId==="string"&&blocks.some(b=>b.id===input.selectedId)?input.selectedId:null;
  return {pageId:input.pageId,selectedId,blocks};
}
export function validateOperatorPlan(value:unknown,context:OperatorContext):OperatorPlan {
  if(!isRecord(value)||!Array.isArray(value.operations)||value.operations.length<1||value.operations.length>6) throw Error("No se obtuvo una propuesta válida (1–6 cambios).");
  const ids=new Set(context.blocks.map(b=>b.id));
  const seen=new Set<string>();
  let added=0;
  const operations:OperatorOperation[]=value.operations.map(o=>{
    if(!isRecord(o)) throw Error("Operación inválida.");
    if(o.kind==="add"){
      if(!ADDS.includes(String(o.type))||!bounded(o.label,100)||!bounded(o.text,2000)||context.blocks.length+(++added)>50) throw Error("Nueva sección inválida.");
      return {kind:"add",type:o.type as Extract<OperatorOperation,{kind:"add"}>["type"],label:o.label.trim(),text:o.text.trim()};
    }
    if(typeof o.id!=="string"||!ids.has(o.id)) throw Error("La sección no pertenece a esta página.");
    const key=o.id+":"+o.kind;if(seen.has(key)) throw Error("Cambio duplicado.");seen.add(key);
    const id=o.id;
    if(o.kind==="text"&&bounded(o.value,2000)) return {kind:"text",id,value:o.value.trim()};
    if((o.kind==="background"||o.kind==="color")&&hex(o.value)) return {kind:o.kind,id,value:o.value};
    if(o.kind==="padding"&&typeof o.value==="number"&&Number.isInteger(o.value)&&o.value>=0&&o.value<=160) return {kind:"padding",id,value:o.value};
    if(o.kind==="align"&&(o.value==="left"||o.value==="center"||o.value==="right")) return {kind:"align",id,value:o.value};
    throw Error("Operación o valor no permitido.");
  });
  return {operations};
}

export function directOperatorPlan(prompt:string,context:OperatorContext):OperatorPlan {
  const p=prompt.trim();
  if(!p||p.length>2000)throw Error("Escribí una instrucción de hasta 2000 caracteres.");
  const lines=p.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
  if(lines.length>1){
    if(lines.length>6) throw Error("Máximo 6 instrucciones por propuesta.");
    return validateOperatorPlan({operations:lines.flatMap(line=>directOperatorPlan(line,context).operations)},context);
  }
  let operation:OperatorOperation|undefined;
  const add=p.match(/^agreg[aá] (texto|secci[oó]n|banner|footer|bot[oó]n|beneficios)\s*:\s*(.+)$/is);
  if(add){
    const type=(/banner/i.test(add[1])?"banner":/footer/i.test(add[1])?"footer":/bot/i.test(add[1])?"button":/beneficios/i.test(add[1])?"features":"text");
    operation={kind:"add",type,label:add[1],text:add[2]};
    return validateOperatorPlan({operations:[operation]},context);
  }
  // Target the active selection unless the instruction explicitly names one unique section type.
  const suffix=p.match(/\s+en\s+(hero|text|image|button|products|features|banner|footer)\s*$/i);
  const matches=suffix?context.blocks.filter(b=>b.type===suffix[1].toLowerCase()):[];
  if(suffix&&matches.length!==1)throw Error("Ese tipo no identifica una única sección. Seleccioná el bloque.");
  const id=suffix?matches[0].id:context.selectedId;
  const body=suffix?p.slice(0,suffix.index).trim():p;
  if(!id) throw Error("Seleccioná una sección del canvas o agregá una nueva.");
  const copy=body.match(/^(?:texto|cambiar texto)\s*:\s*(.+)$/is);
  const bg=body.match(/^(?:cambi[aá] (?:el )?)?fondo(?:\s+a)?\s+(#[a-f\d]{6}|azul|rojo|verde|negro|blanco|violeta|gris)$/i);
  const fg=body.match(/^(?:cambi[aá] (?:el )?)?color(?:\s+a)?\s+(#[a-f\d]{6}|azul|rojo|verde|negro|blanco|violeta|gris)$/i);
  const padding=body.match(/^(?:padding|espaciado)\s+(\d+)$/i);
  const align=body.match(/^alinear\s+(izquierda|centro|derecha)$/i);
  const namedColors:Record<string,string>={azul:"#2563eb",rojo:"#dc2626",verde:"#15803d",negro:"#000000",blanco:"#ffffff",violeta:"#7c3aed",gris:"#64748b"};
  const resolveColor=(value:string)=>namedColors[value.toLowerCase()]||value;
  if(copy)operation={kind:"text",id,value:copy[1]};
  else if(bg)operation={kind:"background",id,value:resolveColor(bg[1])};
  else if(fg)operation={kind:"color",id,value:resolveColor(fg[1])};
  else if(padding)operation={kind:"padding",id,value:Number(padding[1])};
  else if(align)operation={kind:"align",id,value:({izquierda:"left",centro:"center",derecha:"right"} as const)[align[1].toLowerCase() as "izquierda"|"centro"|"derecha"]};
  if(!operation)throw Error("El motor admite texto:, fondo #RRGGBB, color #RRGGBB, padding 0–160, alinear centro y agregá sección: texto. Usá una de las instrucciones compatibles.");
  return validateOperatorPlan({operations:[operation]},context);
}
export function describeOperation(op:OperatorOperation,context:OperatorContext):string {
  if(op.kind==="add")return "Agregar "+op.label+": "+op.text;
  const block=context.blocks.find(b=>b.id===op.id);
  const label=block?.label||op.id;
  const previous=block?.[op.kind];
  return label+" · "+op.kind+": "+String(previous??"")+" → "+String(op.value);
}
export function applyOperatorPlan(blocks:WebCanvasBlockSeed[],context:OperatorContext,plan:OperatorPlan,makeId:()=>string):WebCanvasBlockSeed[] {
  const live=getOperatorContext(context.pageId,context.selectedId,blocks);
  if(JSON.stringify(live)!==JSON.stringify(context))throw Error("El canvas cambió. Generá una nueva propuesta.");
  const safe=validateOperatorPlan(plan,context);
  let next=blocks.map(b=>({...b}));
  for(const operation of safe.operations){
    if(operation.kind==="add"){
      const id=makeId();
      if(next.some(b=>b.id===id))throw Error("Identificador duplicado.");
      next.push({id,type:operation.type,label:operation.label,text:operation.text,background:"#ffffff",color:"#17375b",padding:40,align:"left",fontSize:20,width:100});
    }else{
      const {id,kind,value}=operation;
      next=next.map(b=>b.id===id?{...b,[kind]:value,...(kind==="padding"?{paddingX:value,paddingY:value}:{})}:b);
    }
  }
  return next;
}
