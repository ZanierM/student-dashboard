import {type Concern} from "../lib/plan";
import {barriers,questions,questionTitle} from "../lib/workflow";

export function GuidedQuestions({record,focus,update}:{record:Concern;focus:string;update:(p:Partial<Concern>)=>void}){
 const guidance=record.guidance??{};
 return <section className="guided"><h3>Understand the difficulty</h3><div className="pair">
 <label>{questionTitle(focus)}<select value={guidance.setting??""} onChange={e=>update({guidance:{...guidance,setting:e.target.value}})}><option value="">Choose a context</option>{questions(focus).map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Which barrier should the plan address?<select value={guidance.barrier??""} onChange={e=>update({guidance:{...guidance,barrier:e.target.value}})}><option value="">Choose after discussion</option>{Object.keys(barriers).map(s=><option key={s}>{s}</option>)}</select></label>
 <label>How often has it happened?<select value={guidance.frequency??""} onChange={e=>update({guidance:{...guidance,frequency:e.target.value}})}><option value="">Not yet recorded</option>{["First occurrence","Repeated pattern","Earlier support has been tried"].map(s=><option key={s}>{s}</option>)}</select></label>
 </div><p>Confirm these answers with the student. A working hypothesis can be revised after the first action.</p></section>
}
export function Schedule({record,update}:{record:Concern;update:(p:Partial<Concern>)=>void}){
 return <section className="guided"><h3>Plan the timetable</h3><div className="pair">
 <label>Support start or return date<input type="date" value={record.startDate??""} onChange={e=>update({startDate:e.target.value||undefined})}/></label>
 <label>Assessment or submission date<input type="date" min={record.startDate} value={record.targetDate??""} onChange={e=>update({targetDate:e.target.value||undefined})}/></label>
 <label>Exclude a holiday or closure date<input type="date" value="" onChange={e=>{if(e.target.value)update({excludedDates:[...new Set([...(record.excludedDates??[]),e.target.value])].sort()})}}/></label>
 </div>{(record.excludedDates??[]).map(d=><button key={d} type="button" onClick={()=>update({excludedDates:record.excludedDates?.filter(v=>v!==d)})}>Remove {d}</button>)}
 <p>Generated dates use weekdays and your excluded dates. The assessment or submission date sets the final review for the following school day. Save manual action dates when agreed.</p></section>
}
export function EvidenceChain({record}:{record:Concern}){
 return <section className="evidence-chain" aria-label="Evidence to review"><h3>Evidence to review</h3><dl><dt>Starting evidence</dt><dd>{record.issue||"Add a dated observation."}</dd><dt>Possible barrier</dt><dd>{record.hypothesis||"Generate a plan to record the working hypothesis."}</dd><dt>Support being tried</dt><dd>{record.actions.filter(a=>!a.done).map(a=>a.task).join(" ")||"Review the completed support."}</dd><dt>What will show progress?</dt><dd>{record.outcome||"Agree a comparable measure."}</dd></dl></section>
}
