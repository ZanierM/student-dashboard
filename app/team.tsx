import {type Concern} from "../lib/plan";
import {involvement,responsibilities,coordinationAction} from "../lib/involvement";

export default function Team({record,add}:{record:Concern;add:(action:Concern["actions"][number])=>void}){
 const {assigned,offers}=involvement(record);
 return <section className="team" aria-label="People involved">
 <h3>People involved</h3>
 <p>Agree the plan with the student, including what they will do and what support they need.</p>
 <ul>{assigned.map(role=><li key={role}><strong>{role}{role===(record.lead??"Me")?" · Plan lead":""}</strong><span>{responsibilities[role]}</span><small>{record.actions.filter(a=>a.role===role).length} assigned actions</small></li>)}</ul>
 {offers.map(offer=><div className="team-offer" key={offer.role}><strong>Consider involving the {offer.role.toLowerCase()}</strong><p>{offer.reason}</p><button type="button" disabled={record.actions.length>=40} onClick={()=>add(coordinationAction(offer.task,offer.role))}>Add {offer.role.toLowerCase()} action</button></div>)}
 <details><summary>When to involve others</summary><p><strong>Curriculum leader</strong> — when subject support needs coordination, specialist input or a change in provision.</p><p><strong>Learning leader</strong> — when patterns span subjects or pastoral and curriculum support need a shared approach.</p><p><strong>Parents / carers</strong> — where appropriate under school policy and agreed with the student, to help with a specific home routine or update.</p><p><strong>SLT</strong> — when the review identifies a decision about resources or policy beyond the current team's remit.</p><p>Add an action and choose the relevant role when you agree their involvement.</p></details>
 </section>
}
