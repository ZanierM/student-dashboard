import { ArrowRight, Check, Circle, Flag, ScanLine, ListChecks, ChartNoAxesColumnIncreasing } from "lucide-react";
import type { Concern } from "../lib/plan";
import { day } from "../lib/plan";

const stages = [
  {title:"Identify",icon:ScanLine,anchor:"evidence"},
  {title:"Act",icon:ListChecks,anchor:"plan"},
  {title:"Review",icon:ChartNoAxesColumnIncreasing,anchor:"review"}
];

export function Pathway({interactive=false}:{interactive?:boolean}){
  return <div className="pathway" aria-label="Intervention stages">{stages.map(({title,icon:Icon,anchor},i)=>
    <div className="flowstep" key={title}>{interactive?<a href={"#"+anchor}><Icon size={19}/>{title}</a>:<span><Icon size={19}/>{title}</span>}{i<2&&<ArrowRight aria-hidden="true" size={18}/>}</div>
  )}</div>;
}

export function Timeline({record,toggle}:{record:Concern;toggle:(i:number)=>void}){
  const closed=record.status==="Closed";
  const items=record.actions.map((action,i)=>({date:action.due,title:action.task||"Untitled action",owner:action.role,done:action.done,index:i,kind:"action"}));
  if(record.identified)items.push({date:record.identified,title:"Starting evidence",owner:record.kind,done:!!record.issue,index:-1,kind:"start"});
  record.history.forEach((h,i)=>items.push({date:h.date,title:h.note==="Concern opened"?"Intervention opened":h.note,owner:h.status,done:true,index:i,kind:"history"}));
  if(!closed)items.push({date:record.review,title:"Review the impact",owner:record.lead??"Me",done:false,index:-1,kind:"review"});
  const rank:Record<string,number>={start:0,history:1,action:2,review:3};
  items.sort((a,b)=>a.date.localeCompare(b.date)||rank[a.kind]-rank[b.kind]||a.index-b.index);
  const next=items.find(x=>!x.done&&(x.kind==="action"||x.kind==="review"));
  const completed=record.actions.filter(a=>a.done).length;
  return <section className="timeline" aria-label="Intervention timeline">
    <div className="timeline-head"><h2>Intervention timeline</h2><span>{completed} of {record.actions.length} actions complete</span></div>
    <Pathway interactive/>
    <ol>{items.map(item=>{
      const actionable=item.kind==="action",active=!closed&&item===next;
      const overdue=!closed&&!item.done&&item.date&&item.date<day()&&(actionable||item.kind==="review");
      const Icon=item.done?Check:item.kind==="review"?Flag:Circle;
      return <li key={item.kind+item.index} className={item.done?"finished":active?"current":""}>
        <div className="marker"><Icon size={14} aria-hidden="true"/></div>
        <div className="event"><div className="event-meta"><time dateTime={item.date}>{item.date?new Date(item.date+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):"Date pending"}</time>{active&&<b>Up next</b>}{overdue&&<b className="late">Overdue</b>}</div><strong>{item.title}</strong><small>{item.owner}{actionable&&item.done?" · Complete":""}</small></div>
        {actionable&&!closed&&<button type="button" className="toggle-action" onClick={()=>toggle(item.index)} aria-pressed={item.done} aria-label={(item.done?"Reopen action: ":"Complete action: ")+item.title}>{item.done?"Reopen":"Mark done"}</button>}
        {item.kind==="review"&&<a className="event-link" href="#review">Open review</a>}
      </li>
    })}</ol>
    <button className="primary" type="submit" form="intervention-editor">Save intervention</button>
  </section>
}
