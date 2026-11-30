export const barriers = {
  "Not yet established":"",
  "Pacing and time allocation":"Pacing and task completion",
  "Missed teaching after absence":"Catch-up after absence",
  "Understanding the subject content":"Learning and understanding",
  "Planning workload":"Managing competing deadlines",
  "Organising materials":"Organising notes and materials",
  "Starting the task":"Starting independent work",
  "Remembering what was learned":"Revision and recall",
  "Understanding task instructions":"Understanding exam questions",
  "Confidence to participate":"Academic confidence",
  "Access to materials":"Equipment and access"
};
export function questions(focus:string){
  if(focus.includes("Pacing"))return ["Assessment","Homework","Lesson task"];
  if(focus.includes("absence"))return ["Returning to lessons","Still absent","Already returned"];
  return ["One subject","Several subjects","Study periods or home"];
}
export function questionTitle(focus:string){
  return focus.includes("Pacing")?"Where does time run out?":focus.includes("absence")?"What is the student's return situation?":"Where is the difficulty happening?";
}
export function schoolDay(start:string,offset:number,excluded:string[]=[]){
 const d=new Date(start+"T12:00:00");
 const format=()=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
 const open=()=>d.getDay()!==0&&d.getDay()!==6&&!excluded.includes(format());
 while(!open())d.setDate(d.getDate()+1);
 for(let n=0;n<offset;){d.setDate(d.getDate()+1);if(open())n++}
 return format();
}
export const studentTasks:Record<string,string>={
 "Pacing and task completion":"Use the agreed time checkpoints and record where you reached in the next comparable task.",
 "Catch-up after absence":"Complete the agreed priority learning in the scheduled slots and flag any gaps you still need help with.",
 "Homework completion and quality":"Use the agreed checkpoint, check your work against the success criterion and submit by the agreed date.",
 "Revision and recall":"Complete the agreed retrieval sessions, check your answers and retry the gaps after a delay.",
 "Managing competing deadlines":"Use the agreed priority schedule, bring your progress to the checkpoint and flag clashes early."
};
export function studentTask(focus:string){return studentTasks[focus]??"Complete the agreed practice or routine, bring the resulting work to review and explain what helped or remains difficult."}
