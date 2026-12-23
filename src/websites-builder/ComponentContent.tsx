import { getComponentContent, COMPONENT_CSS } from "./ComponentEngine";
import type { WebCanvasBlockSeed } from "../WebsitesBuilderModel";

export default function ComponentContent({block}:{block:Pick<WebCanvasBlockSeed,"type"|"text">}) {
  const content = getComponentContent(block);
  if (content.kind === "plain") return <div style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{content.text}</div>;
  return <>
    <style>{COMPONENT_CSS}</style>
    <h2 className="ox-component-title">{content.title}</h2>
    {content.kind === "hero" ? <p className="ox-component-description">{content.description}</p> :
      <div className="ox-component-grid">{content.items.map((item,i)=><article className="ox-component-card" key={i}><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>}
  </>;
}
