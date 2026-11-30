import {day, type Concern} from "./plan.ts";

type Role=Concern["actions"][number]["role"];
export const responsibilities:Record<Role,string>={
  "Subject teacher":"Deliver subject teaching or task support and collect evidence of learning.",
  "Form tutor":"Help the student establish routines and follow up day-to-day progress.",
  "Curriculum leader":"Coordinate subject provision and review support that needs a curriculum decision.",
  "Learning leader":"Coordinate pastoral and curriculum support across the student's programme.",
  "Parents / carers":"Contribute agreed support at home through appropriate school communication.",
  "SLT":"Resolve an identified resource or policy decision beyond the current team's remit.",
  "Me":"Coordinate the agreed plan and bring the evidence together at review."
};
export function involvement(record:Concern){
 const assigned=[...new Set([record.lead??"Me",...record.actions.map(a=>a.role)])];
 const evidence=[record.issue,record.staffView].filter(Boolean).join(" ");
 const crossSubject=record.guidance?.setting==="Several subjects"||/across subjects|multiple subjects|several subjects|all subjects|more than one subject/i.test(evidence);
 const reviewed=record.guidance?.frequency==="Earlier support has been tried"||/already tried|despite.*support|support.*(?:failed|not helped)|no improvement after|previous intervention/i.test(evidence);
 const offers:{role:Role;reason:string;task:string}[]=[];
 if(crossSubject)offers.push({role:"Learning leader",reason:"The evidence describes a pattern across subjects.",task:"Bring the relevant subject updates together, agree a manageable combined plan with the student and confirm one review date."});
 if(reviewed){
   const role:Role=crossSubject||["Attendance","Engagement","Behaviour","Independent study"].includes(record.kind)?"Learning leader":"Curriculum leader";
   offers.push({role,reason:"The evidence says earlier support has been tried. Review its delivery and impact before agreeing the next step.",task:"Review what earlier support was delivered and its impact with the student and current lead. Agree an adapted action and a measurable review point."});
 }
 return {assigned,offers:offers.filter((offer,i)=>!assigned.includes(offer.role)&&offers.findIndex(o=>o.role===offer.role)===i)};
}
export function coordinationAction(task:string,role:Role):Concern["actions"][number]{
 return {role,task,due:day(3),done:false};
}
