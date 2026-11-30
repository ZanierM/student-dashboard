import {z} from "zod";
export const roles=["Form tutor","Subject teacher","Curriculum leader","Learning leader","Parents / carers","SLT","Me"] as const;
export const kinds=["Academic progress","Attendance","Engagement","Behaviour","Independent study","Other","Subject","Pastoral"] as const;
export const states=["Open","Monitoring","Closed"] as const;
const date=z.string().date();
export const schema=z.object({
 id:z.string().uuid(),version:z.number().int().nonnegative(),code:z.string().regex(/^[A-Z0-9][A-Z0-9-]{1,19}$/),
 kind:z.enum(kinds),issue:z.string().trim().min(1).max(1500),status:z.enum(states),review:date,
 outcome:z.string().max(600).optional(),studentVoice:z.string().max(1000).optional(),staffView:z.string().max(1000).optional(),lead:z.enum(roles).optional(),identified:z.string().date().optional(),
 actions:z.array(z.object({role:z.enum(roles),task:z.string().trim().min(1).max(500),due:date,done:z.boolean()})).min(1).max(40),
 history:z.array(z.object({date, note:z.string().trim().min(1).max(1500), status:z.enum(states)})).max(1000)
});
export type Concern=z.infer<typeof schema>;
export function day(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}

type Step = [role: typeof roles[number], afterDays: number, task: string];
type Route = { label: string; match: RegExp; steps: Step[] };
const pacing:Route = {
  label:"Pacing and task completion",
  match:/\b(?:(?:ran|runs?|running) out of time|time ran out|not enough time|(?:did not|didn't|doesn't|couldn't|could not) have (?:enough )?time|too little time|time pressure|(?:could not|couldn't|did not|didn't|unable to|struggled to) (?:finish|complete)(?: [^.!?]{1,35}?)? (?:in|on) time|spent too long on|struggles? with (?:timing|pacing))\b/i,
  steps:[
    ["Subject teacher",1,"Review the unfinished task with the student. Record the time available, how far they got and where time was lost."],
    ["Subject teacher",3,"Agree one pacing checkpoint with the student and practise it on a comparable task within their usual time allowance."],
    ["Subject teacher",7,"Compare how much of the next task was completed and the accuracy of the work with the baseline. Ask which part of the plan helped."]
  ]
};
const catchUp:Route = {
  label:"Catch-up after absence",
  match:/\b(?:catch[ -]?up|catching up|missed (?:work|content|learning|topics?|lessons?|classes)|fallen behind|fell behind|behind (?:on|with|in) (?:work|class|coursework|lessons))\b/i,
  steps:[
    ["Subject teacher",1,"Identify the essential knowledge and tasks missed. Gather the relevant notes or worked examples and set aside non-essential backlog."],
    ["Form tutor",2,"When the student returns, check their workload across subjects and agree a manageable order and dates for the priority tasks."],
    ["Subject teacher",7,"Use a short discussion or practice task to check the missed learning. Record what the student can now do and agree any remaining support."]
  ]
};
const absenceContext=/\b(?:absen(?:t|ce|ces)|ill(?:ness)?|unwell|sick(?:ness)?|off school|away from school|miss(?:ed|ing) (?:school|lessons?|classes)|off (?:school )?(?:ill|sick))\b/i;
const routes: Route[] = [
  {label:"Attendance and punctuality",match:/attendan|absen|truan|punctual|late (?:to|for)|arriv\w* late|lateness|miss(?:ing|ed|es) (?:school|lessons|classes)|school refus/i,steps:[
    ["Form tutor",1,"Check the attendance record for a pattern and ask the student about barriers to arriving or attending."],
    ["Learning leader",2,"Agree one attendance support step with the tutor and decide whether contact with home is appropriate."],
    ["Form tutor",7,"Compare attendance and punctuality over the review period with the original pattern."]]},
  {label:"Homework and deadlines",match:/independent study|study period|revision plan|home\s?work|coursework|deadline|assignment|missing work|hand(?:ed|ing)? in|submit|submission/i,steps:[
    ["Subject teacher",1,"Identify the outstanding work with the student and check understanding, time and access to materials."],
    ["Subject teacher",2,"Agree one manageable task, a submission date and how the student can ask for help."],
    ["Subject teacher",7,"Check the next submission against the agreement and record what helped."]]},
  {label:"Assessment and attainment",match:/assess|exam|test result|low (?:mark|score|grade)|underperform|attainment|below (?:target|expect)|failed|failing/i,steps:[
    ["Subject teacher",1,"Review a recent piece of assessed work and identify one recurring gap with the student."],
    ["Curriculum leader",3,"Help select a targeted practice activity and a short check of the identified skill."],
    ["Subject teacher",7,"Use the short check to record which parts the student can now complete independently."]]},
  {label:"Learning and understanding",match:/struggl|understand|confus|fraction|equation|algebra|reading|writing|spell|literacy|numeracy|comprehens|misconception/i,steps:[
    ["Subject teacher",1,"Ask the student to work through an example and identify the first step they find difficult."],
    ["Subject teacher",2,"Model that step, then provide guided practice and one independent example."],
    ["Subject teacher",7,"Check a fresh example of the same skill and record how much prompting was needed."]]},
  {label:"Classroom participation",match:/disrupt|off.task|distract|focus|concentrat|behavio|interrupt|participat|calling out|engag/i,steps:[
    ["Subject teacher",1,"Observe when participation changes and ask the student what makes the task easier or harder."],
    ["Form tutor",3,"Check whether the pattern appears elsewhere and agree one consistent prompt with the teacher."],
    ["Subject teacher",7,"Compare participation in two lessons after the adjustment and record the outcome."]]},
  {label:"Equipment and access",match:/equipment|materials|device|internet|textbook|kit\b|log.?in|laptop/i,steps:[
    ["Form tutor",1,"Check privately which resource the student needs and whether an alternative is available."],
    ["Subject teacher",2,"Arrange access to the required resource or an equivalent activity."],
    ["Form tutor",5,"Check the student can now access and complete the activity."]]}
];
const general:Record<string,Step[]> = {
  Subject:[["Subject teacher",1,"Review a recent example with the student and agree one learning target."],["Subject teacher",7,"Review the next piece of work against that target and record progress."]],
  Pastoral:[["Form tutor",1,"Arrange a private check-in and agree one practical support step."],["Learning leader",5,"Review the agreed support with the form tutor and decide on follow-up."]],
  Other:[["Me",1,"Clarify the learning need with the student and agree a first support step and responsible colleague."],["Me",5,"Check whether the support step was completed and record its effect."]]
};
export function generatePlan(kind:Concern["kind"],issue:string){
  const categoryRoute:Record<string,string>={"Academic progress":"Assessment and attainment",Attendance:"Attendance and punctuality",Engagement:"Classroom participation",Behaviour:"Classroom participation","Independent study":"Homework and deadlines"};
  const evidence=issue.replaceAll("’","'");
  const matched=routes.filter(r=>r.match.test(evidence));
  // A named assessment or assignment can be the timed task itself.
  // Use its setting in diagnosis without adding a second, generic intervention.
  if(absenceContext.test(evidence) && (catchUp.match.test(evidence)||/\b(?:ill|unwell|sick)\b/i.test(evidence))){
    matched.splice(0,matched.length,catchUp,...(pacing.match.test(evidence)?[pacing]:[]));
  } else if(pacing.match.test(evidence)) {
    const independent=matched.filter(r=>r.label==="Attendance and punctuality"||r.label==="Equipment and access");
    matched.splice(0,matched.length,pacing,...independent);
  }
  const category=routes.find(r=>r.label===categoryRoute[kind]);
  if(category&&matched.length===0)matched.push(category);
  const matches=matched.slice(0,2);
  const steps=matches.length?matches.flatMap(r=>r.steps):general[kind]??general.Other;
  const actions:Concern["actions"]=issue.trim()?steps.map(([role,offset,task])=>({role,task,due:day(offset),done:false})).sort((a,b)=>a.due.localeCompare(b.due)):[];
  const outcomes:Record<string,string>={
    "Catch-up after absence":"Complete the agreed priority work after returning and demonstrate the missed learning in a short follow-up task.",
    "Pacing and task completion":"Complete more of a comparable task within the usual time allowance while maintaining accuracy.",
    "Attendance and punctuality":"Attendance or punctuality improves against the recorded baseline.",
    "Homework and deadlines":"The student completes the next agreed task by its deadline.",
    "Assessment and attainment":"The student demonstrates the identified skill on a follow-up assessment.",
    "Learning and understanding":"The student applies the agreed skill independently on a fresh example.",
    "Classroom participation":"The agreed participation behaviour is observed more consistently across two lessons.",
    "Equipment and access":"The student accesses the materials and completes the agreed activity."
  };
  return {actions,review:actions.at(-1)?.due??day(7),lead:actions[0]?.role??"Me",outcome:matches.map(r=>outcomes[r.label]).join(" ")||"Record the agreed change and how it will be checked.",label:matches.map(r=>r.label).join(" and ")||kind+" support"};
}
