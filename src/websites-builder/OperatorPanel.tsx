import { useState, useRef } from "react";
import { Sparkles, Send, Check, X, Undo2 } from "lucide-react";
import { applyOperatorPlan, describeOperation, directOperatorPlan, getOperatorContext, type OperatorContext, type OperatorPlan } from "./OperatorModel";
import type { WebCanvasBlockSeed } from "../WebsitesBuilderModel";
type Props={pageId:string; selectedId:string|null; blocks:WebCanvasBlockSeed[]; onChange:(blocks:WebCanvasBlockSeed[])=>void};
type Entry={id:number;role:"user"|"operator";text:string};
type Pending={context:OperatorContext; plan:OperatorPlan; mode:string; snapshot:string};
const EXAMPLES=["texto: Descubrí nuestros servicios","fondo #17375b","alinear centro","agregá sección: Conocé nuestro equipo"];
export default function OperatorPanel({pageId,selectedId,blocks,onChange}:Props){
  const [prompt,setPrompt]=useState("");
  const [chat,setChat]=useState<Entry[]>([]);
  const [pending,setPending]=useState<Pending|null>(null);
  const [busy,setBusy]=useState(false);
  const [undo,setUndo]=useState<{pageId:string;before:WebCanvasBlockSeed[];after:string}|null>(null);
  const seq=useRef(0);
  const locked=useRef(false);
  const log=(role:Entry["role"],text:string)=>setChat(current=>[...current.slice(-29),{id:++seq.current,role,text}]);
  const selected=blocks.find(b=>b.id===selectedId);
  function propose(){
    if(locked.current||pending||!pageId||!prompt.trim())return;
    const command=prompt.trim(); if(command.length>2000)return;
    const context=getOperatorContext(pageId,selectedId,blocks);
    const snapshot=JSON.stringify(blocks);
    locked.current=true;setBusy(true);setPrompt("");log("user",command);
    try{
      const plan=directOperatorPlan(command,context);
      setPending({plan,context,mode:"Local",snapshot});
      log("operator","Preparé "+plan.operations.length+" cambio(s). Revisalos antes de aplicar.");
    }catch(error){log("operator",error instanceof Error?error.message:"No se pudo preparar el cambio.");}
    finally{locked.current=false;setBusy(false);}
  }
  const stale=!!pending&&(pending.context.pageId!==pageId||pending.snapshot!==JSON.stringify(blocks));
  function apply(){
    if(!pending||stale)return;
    try{
      const before=blocks;
      const next=applyOperatorPlan(blocks,pending.context,pending.plan,()=>crypto.randomUUID());
      onChange(next);setUndo({pageId,before,after:JSON.stringify(next)});setPending(null);log("operator","Cambios aplicados a la página. Podés deshacerlos mientras el canvas no vuelva a cambiar.");
    }catch(e){log("operator",e instanceof Error?e.message:"No se pudo aplicar.");}
  }
  const canUndo=!!undo&&undo.pageId===pageId&&undo.after===JSON.stringify(blocks);
  return <section className="db-panel p-4 ox-operator-chat" aria-label="OriginX Web Operator">
    <div className="flex items-center gap-2"><Sparkles size={18}/><h2 className="font-semibold text-sm">Web Operator</h2></div>
    <p className="mt-2 text-xs text-slate-500">{pageId ? selected?"Seleccionado: "+selected.label:"Página activa · elegí una sección en el canvas." : "Creá y aplicá una propuesta desde Build para empezar."}</p>
    <p className="mt-2 text-[10px] text-slate-500">Motor local de reglas: interpreta instrucciones compatibles y propone cambios sin enviar datos a servicios externos.</p>
    <div className="ox-chat-log mt-3" role="log" aria-live="polite">
      {!chat.length&&<p className="text-xs text-slate-500">Pedime cambios de contenido, colores, alineación, espaciado o nuevas secciones.</p>}
      {chat.map(e=><div key={e.id} className={"ox-chat-message "+e.role}><strong className="block text-[10px]">{e.role==="user"?"Vos":"Web Operator"}</strong>{e.text}</div>)}
    </div>
    {pending&&<div className="ox-chat-pending mt-3" aria-label="Propuesta pendiente">
      <strong className="text-xs">Revisar · {pending.mode}</strong>
      <ul className="mt-2 space-y-2 text-xs">{pending.plan.operations.map((op,i)=><li key={i}>{describeOperation(op,pending.context)}</li>)}</ul>
      {stale&&<p role="alert" className="mt-2 text-xs">El canvas cambió. Descartá y generá otra propuesta.</p>}
      <div className="mt-3 flex gap-2"><button type="button" className="db-primary flex items-center gap-1 px-2 py-2 text-xs" disabled={stale} onClick={apply}><Check size={13}/>Aplicar</button><button type="button" className="db-secondary flex items-center gap-1 px-2 py-2 text-xs" onClick={()=>{setPending(null);log("operator","Propuesta descartada.");}}><X size={13}/>Descartar</button></div>
    </div>}
    <div className="mt-3 flex flex-wrap gap-1">{EXAMPLES.map(example=><button type="button" key={example} className="ox-chat-example" disabled={busy||!!pending||!pageId} onClick={()=>setPrompt(example)}>{example}</button>)}</div>
    <label className="mt-3 block text-xs">Instrucción
      <textarea className="db-input mt-1 p-2 text-xs" rows={4} disabled={!pageId||busy||!!pending} maxLength={2000} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="¿Qué querés cambiar?"/>
    </label>
    <button type="button" className="db-primary mt-2 flex w-full items-center justify-center gap-2 py-3 text-xs" disabled={!pageId||!prompt.trim()||busy||!!pending} onClick={propose}><Send size={14}/>{busy?"Preparando…":"Proponer cambios"}</button>
    {undo&&<button type="button" disabled={!canUndo} className="db-secondary mt-2 flex items-center gap-1 px-2 py-2 text-xs" onClick={()=>{if(canUndo){onChange(undo.before);setUndo(null);log("operator","Cambio revertido.");}}}><Undo2 size={13}/>Deshacer último cambio</button>}
  </section>;
}
