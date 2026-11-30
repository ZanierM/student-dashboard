import {z} from "zod";
export const roles=["Form tutor","Subject teacher","Curriculum leader","Learning leader","Parents / carers","SLT","Me"] as const;
export const kinds=["Academic progress","Attendance","Engagement","Behaviour","Independent study","Other","Subject","Pastoral"] as const;
export const states=["Open","Monitoring","Closed"] as const;
const date=z.string().date();
export const schema=z.object({
 id:z.string().uuid(),version:z.number().int().nonnegative(),code:z.string().regex(/^[A-Z0-9][A-Z0-9-]{1,19}$/),
 kind:z.enum(kinds),issue:z.string().trim().min(1).max(1500),status:z.enum(states),review:date,
 focus:z.string().max(100).optional(),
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
    ["Form tutor",7,"Compare attendance in the agreed review period with a comparable baseline period and record which support was delivered."]]},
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

const specific: Route[] = [
  {label:"Applying feedback",match:/feedback|same mistakes|corrections|redraft|respond.*mark/i,steps:[
    ["Subject teacher",1,"Select one recurring feedback point from the latest work. Ask the student to explain what change is needed."],
    ["Subject teacher",3,"Model that correction, then ask the student to improve one section and apply it to a fresh response."],
    ["Subject teacher",7,"Compare the original, corrected and fresh responses against the same feedback point. Record whether the student applied it independently."]]},
  {label:"Revision and recall",match:/revis|recall|remember|forget|retriev|memor/i,steps:[
    ["Subject teacher",1,"Use a short, low-stakes recall check to identify which parts of the named topic the student can retrieve without notes."],
    ["Form tutor",3,"Help the student schedule two short retrieval sessions on the identified gaps, with self-checking against an answer guide."],
    ["Subject teacher",10,"Repeat a comparable recall check after a delay. Compare correct answers with the baseline and ask which practice was completed."]]},
  {label:"Essay structure and explanation",match:/essay|paragraph|explain|analys|evaluat|judgement|argument|extended (?:answer|response)/i,steps:[
    ["Subject teacher",1,"Review one response with the student and identify the precise weakness in structure, explanation or use of evidence."],
    ["Subject teacher",3,"Model one improved paragraph, then ask the student to plan and write a fresh paragraph using the same success criterion."],
    ["Subject teacher",7,"Compare an independent response with the original using the agreed criterion. Record the quality of explanation and how much prompting was needed."]]},
  {label:"Planning and organisation",match:/organis|organiz|procrastinat|plan.*workload|overwhelm|start.*work|prioriti/i,steps:[
    ["Form tutor",1,"List the actual tasks and dates with the student. Identify the first task they have not started and what is blocking it."],
    ["Form tutor",3,"Agree one small starting step and a realistic study slot. Check that the student has the resources to begin."],
    ["Form tutor",7,"Check which planned starting steps and tasks were completed. Compare this with the original backlog and revise the schedule with the student."]]},
];
const punctuality: Route = {label:"Punctuality",match:/punctual|late (?:to|for)|arriv\w* late|lateness/i,steps:[
  ["Form tutor",1,"Check which lessons start late for the student and ask about the specific barrier to arriving on time."],
  ["Form tutor",3,"Agree one arrival routine with the student and a consistent check with the relevant lesson teacher."],
  ["Form tutor",7,"Compare on-time arrivals across five relevant lessons with the baseline. Record whether the routine was followed."]]};
const allRoutes=[catchUp,pacing,punctuality,...specific,...routes];
export const planFocuses=allRoutes.map(r=>r.label);
const categoryRoute:Record<string,string>={"Academic progress":"Assessment and attainment",Attendance:"Attendance and punctuality",Engagement:"Classroom participation",Behaviour:"Classroom participation","Independent study":"Planning and organisation"};
const outcomes:Record<string,string>={
  "Catch-up after absence":"Complete the agreed essential missed learning after returning and demonstrate understanding in a short follow-up task.",
  "Pacing and task completion":"Complete more of a comparable task within the usual time allowance while maintaining accuracy.",
  Punctuality:"Increase on-time arrivals across five relevant lessons compared with the recorded baseline.",
  "Attendance and punctuality":"Increase attendance in the agreed review period compared with a comparable baseline period.",
  "Homework and deadlines":"Submit the next agreed task by its deadline and record whether the agreed checkpoint was met.",
  "Assessment and attainment":"Improve performance on the identified assessment gap in a comparable follow-up task.",
  "Learning and understanding":"Complete a fresh example of the identified skill independently, with fewer prompts than at baseline.",
  "Classroom participation":"Demonstrate the agreed participation behaviour more consistently across two comparable lessons.",
  "Equipment and access":"Access the required materials and complete the agreed activity using them.",
  "Applying feedback":"Apply the selected feedback point independently in a fresh response.",
  "Revision and recall":"Retrieve more of the identified topic correctly after a delay, compared with the initial recall check.",
  "Essay structure and explanation":"Meet the agreed writing criterion in an independent response with less prompting than at baseline.",
  "Planning and organisation":"Start the agreed tasks in the planned study slots and reduce the recorded backlog."
};
function recognise(text:string){
  const evidence=text.replaceAll("’","'");
  const sentences=evidence.split(/[.!?;\n]+/).filter(sentence=>
    !/\b(?:no (?:difficulty|problem|issue)|not (?:a |an )?(?:issue|problem)|no longer|used to|previously|resolved)\b/i.test(sentence));
  const relevant=sentences.join(". ");
  if(absenceContext.test(relevant)&&(catchUp.match.test(relevant)||/\b(?:ill|unwell|sick)\b/i.test(relevant)))return catchUp;
  if(pacing.match.test(relevant))return pacing;
  if(punctuality.match.test(relevant))return punctuality;
  // Deadlines identify a delivery problem even when the work happens to be an essay.
  const deadline=routes.find(r=>r.label==="Homework and deadlines")!;
  if(/missed.*deadline|overdue|not (?:handed|submitted)|late (?:homework|assignments?|essays?)|missing work/i.test(relevant))return deadline;
  return [...specific,...routes].find(r=>r.match.test(relevant));
}
export function generatePlan(kind:Concern["kind"],issue:string,context:{focus?:string;studentVoice?:string;staffView?:string}={}){
  const explicit=allRoutes.find(r=>r.label===context.focus);
  const evidenceRoute=recognise(issue);
  const contextualRoute=recognise([context.studentVoice,context.staffView].filter(Boolean).join(". "));
  const selected=explicit??evidenceRoute??contextualRoute;
  const provisional=allRoutes.find(r=>r.label===categoryRoute[kind]);
  const route=selected??provisional;
  const needsClarification=!selected;
  const steps:Step[]=needsClarification?[
    ["Me",1,"Clarify the precise barrier with the student and subject teacher. Record one dated example and what successful improvement would look like."],
    ["Me",3,"Agree a focused support step, its responsible role and a comparable measure before confirming the intervention."]
  ]:route!.steps;
  const actions:Concern["actions"]=issue.trim()?steps.map(([role,offset,task])=>({role,task,due:day(offset),done:false})):[];
  return {
    actions,review:actions.at(-1)?.due??day(7),lead:actions[0]?.role??"Me",
    outcome:needsClarification?"Agree the specific improvement and its baseline measure with the student and relevant teacher.":outcomes[route!.label],
    label:needsClarification?"Clarify the learning need":route!.label,
    reason:explicit?"Using your chosen focus.":evidenceRoute?"Suggested from the baseline evidence.":contextualRoute?"Suggested from student voice or staff judgement.":"Add a specific example or choose an intervention focus to build a targeted plan.",
    needsClarification
  };
}
