import {barriers,schoolDay,studentTask} from "./workflow.ts";
import {z} from "zod";
export const roles=["Form tutor","Subject teacher","Curriculum leader","Learning leader","Parents / carers","SLT","Me"] as const;
export const kinds=["Academic progress","Attendance","Engagement","Behaviour","Independent study","Other","Subject","Pastoral"] as const;
export const states=["Open","Monitoring","Closed"] as const;
const date=z.string().date();
export const schema=z.object({
 id:z.string().uuid(),version:z.number().int().nonnegative(),code:z.string().regex(/^[A-Z0-9][A-Z0-9-]{1,19}$/),
 kind:z.enum(kinds),issue:z.string().trim().min(1).max(1500),status:z.enum(states),review:date,
 guidance:z.object({setting:z.string().max(80).optional(),barrier:z.string().max(80).optional(),frequency:z.string().max(80).optional()}).optional(),
 startDate:date.optional(),targetDate:date.optional(),excludedDates:z.array(date).max(400).optional(),
 hypothesis:z.string().max(800).optional(),studentAction:z.string().max(600).optional(),
 focus:z.string().max(100).optional(),
 outcome:z.string().max(600).optional(),studentVoice:z.string().max(1000).optional(),staffView:z.string().max(1000).optional(),lead:z.enum(roles).optional(),identified:z.string().date().optional(),
 actions:z.array(z.object({role:z.enum(roles),task:z.string().trim().min(1).max(500),due:date,done:z.boolean()})).min(1).max(40),
 history:z.array(z.object({date, note:z.string().trim().min(1).max(1500), status:z.enum(states),decision:z.enum(["Continue","Adapt","Monitor","Close"]).optional(),delivery:z.string().max(100).optional(),impact:z.string().max(1500).optional()})).max(1000)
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
    ["Subject teacher",3,"Select a targeted practice activity and a short check of the identified skill with the student."],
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
const extended:(Route & {outcome:string})[] = [
  {
    label:"Organising notes and materials",
    match:/disorgani[sz]|organi[sz]ation(?:al)?|organi[sz].*(?:notes|folder|materials|equipment)|(?:lost|losing|lose|missing|forgot|forget).*\b(?:notes|folder|equipment|books|materials)|messy.*(?:notes|folder)/i,
    steps:[
      ["Form tutor", 1, "Ask the student to find the notes and resources for one current task. Identify what is missing or difficult to retrieve."],
      ["Form tutor", 3, "Agree a simple folder or digital filing system, file the current topic together and create a short preparation checklist."],
      ["Subject teacher", 10, "Across three lessons, check whether the student brings or accesses the required materials and can retrieve the relevant notes. Compare with the baseline."]
    ],
    outcome:"Access the required materials and retrieve the relevant notes independently in three consecutive lessons."
  },
  {
    label:"Managing competing deadlines",
    match:/competing deadlines|multiple deadlines|too many deadlines|deadlines.*(?:clash|same|once)|workload|overload|balance.*(?:homework|subjects|work)|prioriti[sz]/i,
    steps:[
      ["Form tutor", 1, "Map the actual deadlines across subjects with the student. Check task size, current progress and available study time before agreeing priorities."],
      ["Form tutor", 3, "Break the priority tasks into small outputs and allocate realistic study slots. Coordinate any proposed deadline adjustment with the relevant subject teacher."],
      ["Form tutor", 10, "Compare completed outputs and submission dates with the agreed schedule. Ask whether the workload was manageable and revise the next week's plan."]
    ],
    outcome:"Complete the agreed priority outputs in their study slots and meet the coordinated submission dates."
  },
  {
    label:"Independent-study routine",
    match:/independent study|study routine|study timetable|self.directed|study.*(?:unstructured|routine)|(?:doesn.t|not|never).*study.*(?:home|outside)|work independently/i,
    steps:[
      ["Form tutor", 1, "Review one week's independent study with the student. Identify available study slots and one subject task that needs a clear routine."],
      ["Subject teacher", 3, "Agree a specific task, the resources needed and what a completed output looks like. Ask the student to schedule two realistic study slots."],
      ["Form tutor", 10, "Review the outputs from the two scheduled sessions with the student. Check whether work was completed independently and adapt the routine around the barriers reported."]
    ],
    outcome:"Complete the agreed learning outputs in two scheduled independent-study sessions and explain what was learned."
  },
  {
    label:"Homework completion and quality",
    match:/homework|home work|home.learning|unfinished.*(?:assignment|task)|(?:incomplete|rushed|minimal|poor).*assignment/i,
    steps:[
      ["Subject teacher", 1, "Review one homework task with the student. Check the instructions, understanding, access to resources and the specific part that is incomplete or below the expected standard."],
      ["Subject teacher", 3, "Agree a manageable task with a clear success criterion and an interim checkpoint. Ask the student to explain their first step and schedule time to complete it."],
      ["Subject teacher", 10, "Compare the next two homework submissions with the agreed deadline and success criterion. Ask what helped and record whether further teaching or a study-routine adjustment is needed."]
    ],
    outcome:"Submit the next two homework tasks by the agreed dates and meet the stated success criterion."
  },

{label:"Understanding exam questions",match:/command words?|misread.*question|misunderst.*question|answer.*wrong question|what.*question.*asking/i,steps:[["Subject teacher", 1, "Review two answers with the student and identify which command word or instruction was misunderstood."], ["Subject teacher", 3, "Model how to identify the command word, topic and scope. Ask the student to annotate three fresh questions before planning an answer."], ["Subject teacher", 10, "Check three fresh questions independently. Compare interpretation and relevance of the answers with the original examples."]],outcome:"Interpret the command word and scope correctly in three fresh questions and produce relevant answer plans."},
{label:"Calculation accuracy",match:/calculation|arithmetic|units? error|rounding|calculator|careless.*(?:math|number)|numerical error/i,steps:[["Subject teacher", 1, "Review the calculations with the student and identify whether errors arise in setup, arithmetic, units or rounding."], ["Subject teacher", 3, "Model a check for the specific error, then practise on a short set of comparable calculations."], ["Subject teacher", 10, "Use a fresh set of comparable calculations. Record accuracy and whether the student used the agreed check independently."]],outcome:"Reduce the identified calculation error on a comparable task while retaining the correct method."},
{label:"Using evidence and quotations",match:/quotations?|quoting|support.*(?:evidence|examples)|integrat.*evidence|lack.*evidence|use.*(?:evidence|examples)/i,steps:[["Subject teacher", 1, "Review one paragraph and identify where a claim needs a relevant example, data point or quotation."], ["Subject teacher", 3, "Model selecting and explaining one piece of evidence, then ask the student to revise a paragraph and write a fresh one."], ["Subject teacher", 10, "Compare the fresh paragraph with the original for relevance of evidence and explanation of how it supports the claim."]],outcome:"Select relevant evidence and explain its contribution to a claim independently in a fresh paragraph."},
{label:"Reading complex material",match:/reading comprehension|dense text|complex text|understand.*(?:text|article)|read.*slow|reading.*difficult/i,steps:[["Subject teacher", 1, "Read a short subject passage with the student and identify whether vocabulary, sentence meaning or prior knowledge blocks understanding."], ["Subject teacher", 3, "Model annotation and a short summary of one paragraph. Ask the student to apply the approach to a second paragraph."], ["Subject teacher", 10, "Use a comparable fresh passage and check the student can explain its central idea and supporting detail with fewer prompts."]],outcome:"Explain the central idea and supporting detail of comparable subject material independently."},
{label:"Subject vocabulary",match:/vocabular|terminology|technical terms?|key terms?|definitions?/i,steps:[["Subject teacher", 1, "Use a short explanation task to identify which subject terms the student confuses and what each means in context."], ["Subject teacher", 3, "Create a small set of examples and non-examples for those terms and practise using them in subject sentences."], ["Subject teacher", 10, "Ask the student to explain and use the same terms in a fresh context after a delay. Compare with the initial explanations."]],outcome:"Use the identified subject terms accurately in fresh explanations after a delay."},
{label:"Active revision methods",match:/passive revision|reread|re.read|highlight.*notes|cop(?:y|ying).*notes|revision.*(?:ineffective|not working)|revise.*(?:ineffective|not working)/i,steps:[["Subject teacher", 1, "Ask the student to demonstrate their usual revision method and use a short recall check on the material."], ["Subject teacher", 3, "Replace one rereading session with closed-book questions, checking answers and retrying the gaps. Schedule a delayed retry."], ["Subject teacher", 10, "Compare recall after the delayed retry with the initial check and ask which parts of the new routine were completed."]],outcome:"Recall more of the studied material after a delay using a completed retrieval and checking routine."},
{label:"Starting independent work",match:/cannot start|can't start|doesn.t start|blank page|starting.*(?:task|work)|avoid.*start|procrastinat/i,steps:[["Form tutor", 1, "Ask the student to show where they stop when beginning a specific task. Check they understand its first step and have the materials."], ["Form tutor", 3, "Agree a small first output and a short study slot. Model the first step, then let the student start a comparable task."], ["Form tutor", 10, "Check whether the student started the next two tasks in their planned slots and produced the agreed first output."]],outcome:"Start the next two agreed tasks in their study slots with less prompting."},
{label:"Productive study periods",match:/study periods?|free periods?|study centre|study time.*wast/i,steps:[["Form tutor", 1, "Review how two recent study periods were used and ask the student which task they intended to complete."], ["Form tutor", 3, "Agree one specific output before the next study period and a brief end-of-session check with the form tutor."], ["Form tutor", 10, "Compare planned and completed outputs across three study periods and agree which routine to continue."]],outcome:"Produce the agreed output in more of the next three study periods than at baseline."},
{label:"Digital distraction",match:/phone|social media|digital distract|gaming|notifications?|scrolling/i,steps:[["Subject teacher", 1, "Identify when phone or device use interrupts the learning task and ask the student what makes it difficult to disengage."], ["Subject teacher", 3, "Agree a device routine consistent with school policy, alongside a clear task checkpoint and an agreed prompt."], ["Subject teacher", 10, "Check completion and time on task in two comparable sessions. Ask the student whether the device routine helped."]],outcome:"Meet the agreed task checkpoints with fewer interruptions from non-learning device use."},
{label:"Academic confidence",match:/confidence|fear.*(?:wrong|fail)|afraid.*(?:wrong|fail)|won.t.*answer|reluctant.*(?:answer|contribut)|avoid.*(?:answer|question)/i,steps:[["Subject teacher", 1, "Ask the student privately which learning situation feels difficult and agree a small contribution they are willing to try."], ["Subject teacher", 3, "Offer rehearsal or thinking time before the agreed contribution. Give specific feedback on the learning demonstrated."], ["Subject teacher", 10, "Check whether the student made the agreed contribution in two lessons and ask how manageable it felt."]],outcome:"Make the agreed contribution in two lessons and report whether the support made participation more manageable."},
{label:"Assessment pressure",match:/exam anxiety|test anxiety|panic.*(?:exam|test|assess)|(?:exam|test|assess).*panic|freeze.*(?:exam|test)|(?:exam|test).*freez/i,steps:[["Subject teacher", 1, "Ask the student which part of a timed assessment becomes difficult and compare this with what they can do in routine classwork."], ["Subject teacher", 3, "Agree a manageable practice task and a familiar starting routine with the student, using their usual agreed assessment conditions."], ["Subject teacher", 10, "Compare task initiation and completion in a similar practice task and ask whether the routine helped. Agree further school support if needed."]],outcome:"Begin and complete more of a comparable practice task using the agreed starting routine."},
{label:"Seeking help",match:/help.seeking|ask.*help|asking.*question|suffer.*silence|stuck.*silent|doesn.t.*tell.*stuck/i,steps:[["Subject teacher", 1, "Agree with the student how they can signal that they are stuck and identify a recent point where help was needed."], ["Subject teacher", 3, "Practise stating what they tried and the precise step they need help with. Arrange a predictable teacher check-in."], ["Subject teacher", 10, "Across two tasks, check whether the student used the agreed signal and resumed work after support."]],outcome:"Use the agreed help signal and resume the task after support in the next two opportunities."},
];
const allRoutes=[catchUp,pacing,punctuality,...extended,...specific,...routes];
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
  const organisation=extended.slice(0,3).find(r=>r.match.test(relevant));
  if(organisation)return organisation;
  const deadline=routes.find(r=>r.label==="Homework and deadlines")!;
  if(/missed.*deadline|overdue|not (?:handed|submitted)|late (?:homework|assignments?|essays?)|missing work/i.test(relevant))return deadline;
  return [...extended,...specific,...routes].find(r=>r.match.test(relevant));
}
export function generatePlan(kind:Concern["kind"],issue:string,context:Partial<Concern>={}){
  const explicit=allRoutes.find(r=>r.label===context.focus);
  const evidenceRoute=recognise(issue);
  const contextualRoute=recognise([context.studentVoice,context.staffView].filter(Boolean).join(". "));
  const barrierFocus=barriers[context.guidance?.barrier as keyof typeof barriers];
  const clarified=allRoutes.find(r=>r.label===barrierFocus);
  const selected=explicit??clarified??evidenceRoute??contextualRoute;
  const provisional=allRoutes.find(r=>r.label===categoryRoute[kind]);
  const route=selected??provisional;
  const needsClarification=!selected;
  const steps:Step[]=needsClarification?[
    ["Me",1,"Clarify the precise barrier with the student and subject teacher. Record one dated example and what successful improvement would look like."],
    ["Me",3,"Agree a focused support step, its responsible role and a comparable measure before confirming the intervention."]
  ]:route!.steps;
  const actions:Concern["actions"]=issue.trim()?steps.map(([role,offset,task])=>({role,task,due:schoolDay(context.startDate||day(),offset,context.excludedDates),done:false})):[];
  const setting=context.guidance?.setting;
  if(setting&&actions.length)actions[0].task=actions[0].task+" Use the student's "+setting.toLowerCase()+" context.";
  let review=actions.at(-1)?.due??schoolDay(context.startDate||day(),7,context.excludedDates);
  if(context.targetDate&&actions.length){
    review=schoolDay(context.targetDate,1,context.excludedDates);
    actions[actions.length-1].due=review;
    for(let i=0;i<actions.length-1;i++){
      if(actions[i].due>context.targetDate)actions[i].due=schoolDay(context.startDate||day(),0,context.excludedDates);
    }
  }
  const focus=needsClarification?"Clarify the learning need":route!.label;
  return {
    hypothesis:needsClarification?"The barrier is still being established. Use the first conversation and dated example to test possible explanations.":"Working hypothesis to check with the student: "+(context.guidance?.barrier&&barrierFocus?context.guidance.barrier.toLowerCase():focus.toLowerCase())+" may be contributing to the difficulty.",
    studentAction:studentTask(focus),
    actions,review,lead:actions[0]?.role??"Me",
    outcome:needsClarification?"Agree the specific improvement and its baseline measure with the student and relevant teacher.":outcomes[route!.label]??extended.find(r=>r.label===route!.label)?.outcome,
    label:needsClarification?"Clarify the learning need":route!.label,
    reason:explicit?"Using your chosen focus.":clarified?"Using the barrier selected in the guided questions.":evidenceRoute?"Suggested from the baseline evidence.":contextualRoute?"Suggested from student voice or staff judgement.":"Add a specific example or choose an intervention focus to build a targeted plan.",
    needsClarification
  };
}
