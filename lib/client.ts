import {createClient} from "@supabase/supabase-js";
import {schema} from "./plan";
export const db=createClient("https://oqwrzbsphnaqivbydykq.supabase.co","sb_publishable_n80XvLVCNBrWX7YGQiwSMw_Vp_YKhfc",{auth:{storage:window.sessionStorage,storageKey:"sixth-form-progress-session"}});
const table="sixth_form_interventions";
export const request:typeof fetch=async (_url,init={})=>{
 const method=init.method??"GET";
 if(method==="GET"){
   const records=[];
   for(let start=0;;start+=200){
     const {data,error}=await db.from(table).select("data,version").order("id").range(start,start+199);
     if(error)return Response.json("Unable to load interventions.",{status:403});
     records.push(...data.map(r=>schema.parse({...r.data,version:r.version})));
     if(data.length<200)break;
   }
   return Response.json(records);
 }
 const input=JSON.parse(String(init.body));
 if(method==="DELETE"){
   const {data,error}=await db.from(table).delete().eq("id",input.id).eq("version",input.version).select("id");
   return Response.json(!error&&data?.length===1,{status:!error&&data?.length===1?200:409});
 }
 const d=schema.parse(input),version=d.version+1;
 const write=d.version===0?db.from(table).insert({id:d.id,version,data:d}):db.from(table).update({version,data:d}).eq("id",d.id).eq("version",d.version);
 const {data,error}=await write.select("id");
 if(error||data?.length!==1)return Response.json("Save failed. Reopen the register to check for edits on another device.",{status:409});
 return Response.json({...d,version});
};
