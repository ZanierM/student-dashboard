import {useMemo} from "react";
import Register from "./register";
import {day, type Concern} from "../lib/plan";

function examples():Concern[]{
  const step=(role:Concern["actions"][number]["role"],task:string,offset:number,done=false)=>({role,task,due:day(offset),done});
  return [
    {id:"12ec0100-8cae-4500-8000-000000000001",version:1,code:"DEMO-01",kind:"Independent study",identified:day(-3),status:"Open",issue:"Two history essays missed their deadlines. The student has notes for both but has found it difficult to turn them into a first draft.",studentVoice:"A short outline deadline would help me start earlier.",lead:"Subject teacher",outcome:"Submit the next essay by the agreed deadline using an outline checkpoint.",review:day(5),history:[],actions:[
      step("Subject teacher","Review the two missed deadlines and agree an outline checkpoint.",-2,true),
      step("Form tutor","Check the outline during the next study period.",0),
      step("Subject teacher","Compare the submission date and essay structure with the agreement.",4)]},
    {id:"12ec0100-8cae-4500-8000-000000000002",version:1,code:"DEMO-02",kind:"Attendance",identified:day(-9),status:"Monitoring",issue:"The student arrived on time for two of five first lessons in the baseline week.",studentVoice:"Checking in with my tutor helps me plan my mornings.",lead:"Form tutor",outcome:"Arrive on time for at least four of the next five first lessons.",review:day(3),history:[{date:day(-2),status:"Monitoring",note:"Three of four first lessons were on time. Complete the five-lesson sample before deciding whether support can be reduced."}],actions:[
      step("Form tutor","Identify the morning barrier with the student and agree a check-in.",-8,true),
      step("Learning leader","Agree a consistent arrival check with first-lesson teachers.",-6,true),
      step("Form tutor","Collect the fifth lesson mark and compare the two weeks.",1)]},
    {id:"12ec0100-8cae-4500-8000-000000000003",version:1,code:"DEMO-03",kind:"Academic progress",identified:day(-12),status:"Open",issue:"In an economics assessment, one of four extended answers used evidence to support a judgement.",studentVoice:"I know the content but lose track of how to justify my final point.",lead:"Curriculum leader",outcome:"Use relevant evidence to justify a judgement in three of four fresh responses.",review:day(-1),history:[{date:day(-2),status:"Open",note:"The follow-up sample contains three evidence-supported judgements across four answers. The team still needs to decide whether to monitor independent application."}],actions:[
      step("Subject teacher","Model one evidence-supported judgement using an anonymised response.",-10,true),
      step("Curriculum leader","Agree the marking criteria for a fresh four-question sample.",-7,true),
      step("Subject teacher","Mark the new responses against the same criteria.",-2,true)]}
  ];
}
const choices=["study","attendance","assessment"];
const titles=["Essay deadlines","Morning attendance","Assessment feedback"];
export default function Examples({selected}:{selected:string}){
  const records=useMemo(examples,[]);
  const index=choices.indexOf(selected);
  const memory=useMemo(()=>{
    const rows=new Map(records.map(row=>[row.id,structuredClone(row)]));
    const request:typeof fetch=async(_url,options={})=>{
      if(options.method==="POST"){
        const record=JSON.parse(String(options.body));record.version++;rows.set(record.id,record);return Response.json(record);
      }
      if(options.method==="DELETE"){rows.delete(JSON.parse(String(options.body)).id);return Response.json(true)}
      return Response.json([...rows.values()]);
    };
    return request;
  },[records]);
  return <><nav className="demo-nav" aria-label="Fictional examples"><strong>Example flows</strong>{choices.map((id,i)=><a key={id} aria-current={index===i?"page":undefined} href={"?example="+id}>{titles[i]}</a>)}<a href="./">Exit examples</a></nav><p className="demo-note">Fictional student records. Try completing an action or reviewing its impact. Changes last until you leave or refresh.</p><Register request={memory} initialRecord={records[index]} demo/></>
}
