import React,{useEffect,useState} from "react";
import {createRoot} from "react-dom/client";
import {db,request} from "./lib/client";
import Examples from "./app/examples";
import Register from "./app/register";
import {Pathway} from "./app/timeline";
import {Route} from "lucide-react";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/newsreader/wght.css";
import "./app/globals.css";
function App(){
 const [user,U]=useState<string|null>(null),[allowed,A]=useState(false),[email,E]=useState(""),[password,P]=useState(""),[message,M]=useState(""),[busy,B]=useState(false);
 useEffect(()=>{const {data}=db.auth.onAuthStateChange((_event,session)=>{U(session?.user.id??null);if(!session)A(false)});return ()=>data.subscription.unsubscribe()},[]);
 useEffect(()=>{let active=true;A(false);if(user)db.from("sixth_form_owner").select("user_id").eq("user_id",user).maybeSingle().then(({data,error})=>{if(active){A(!!data);M(error?"Unable to check access.":data?"":"This account has no access to the register.")}});return()=>{active=false}},[user]);
 async function logout(){const {error}=await db.auth.signOut({scope:"local"});M(error?"Sign-out failed. Please try again.":"")}
 if(allowed&&user)return <Register request={request} signOut={logout}/>;
 return <main className="login"><section className="login-cover"><div className="school"><Route/>Mayfield Grammar School</div><div><h1>Sixth Form<br/><em>Progress</em></h1><p>Academic intervention register</p></div><Pathway/></section><section className="login-form"><form onSubmit={async e=>{e.preventDefault();B(true);try{const {error}=await db.auth.signInWithPassword({email,password});M(error?"Sign-in failed. Check your details and try again.":"Checking register access…");P("")}finally{B(false)}}}><fieldset><h2>Sign in</h2><p>Use your NPQSL journal account.</p>{user?<button type="button" onClick={logout}>Sign out</button>:<><label>Email<input type="email" autoComplete="username" required value={email} onChange={e=>E(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>P(e.target.value)}/></label><button disabled={busy} className="primary">{busy?"Signing in…":"Sign in"}</button></>}<a href="?example=study">View example flows</a><span role="status">{message}</span></fieldset></form></section></main>
}
const example=new URLSearchParams(window.location.search).get("example");
createRoot(document.getElementById("root")!).render(example!==null?<Examples selected={example}/>:<App/>);
