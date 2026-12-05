 "use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

type Profile = { full_name: string; country: string; location: string; email: string; phone: string; education: string; english_level: string; experience: string; visa_sponsorship: boolean; excluded_countries: string };
type Job = { id: string; title: string; company: string; country: string; location: string; salary: string; description: string; url: string; visa_status: string; created_at?: string };
type Application = { id: string; job_title: string; company: string; job_url: string; status: string; cover_letter: string; created_at: string };
const emptyProfile: Profile = { full_name:"", country:"", location:"", email:"", phone:"", education:"", english_level:"Basic", experience:"", visa_sponsorship:true, excluded_countries:"Saudi Arabia" };

export default function Home() {
  const supabase = useMemo(() => createClient(), []);
  const [session, setSession] = useState<any>(null);
  const [mode, setMode] = useState<"signin"|"signup">("signup");
  const [authEmail, setAuthEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [apps, setApps] = useState<Application[]>([]);
  const [tab, setTab] = useState("jobs");
  const [query, setQuery] = useState("housekeeping cleaner warehouse general worker");
  const [country, setCountry] = useState("Any country except Saudi Arabia");
  const [jobUrl, setJobUrl] = useState("");
  const [jobText, setJobText] = useState("");
  const [letter, setLetter] = useState("");
  const [selectedJob, setSelectedJob] = useState<Job|null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => { if (session) { loadProfile(); loadApps(); } }, [session]);
  async function loadProfile() {
    const { data } = await supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
    if (data) setProfile({ ...emptyProfile, ...data });
    else setProfile(p => ({...p, email: session.user.email || ""}));
  }
  async function loadApps() {
    const { data } = await supabase.from("applications").select("*").order("created_at", {ascending:false});
    setApps(data || []);
  }
  async function saveProfile() {
    setBusy(true); setNotice("");
    const { error } = await supabase.from("profiles").upsert({ ...profile, id: session.user.id, email: session.user.email });
    setBusy(false); setNotice(error ? error.message : "Profile saved.");
  }
  async function auth() {
    setBusy(true); setNotice("");
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email: authEmail, password })
      : await supabase.auth.signInWithPassword({ email: authEmail, password });
    setBusy(false);
    setNotice(result.error?.message || (mode === "signup" ? "Account created. Check your email to confirm, then sign in." : "Signed in."));
  }
  async function searchJobs() {
    setBusy(true); setNotice("");
    try {
      const res = await fetch("/api/jobs/search", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({query,country,exclude:profile.excluded_countries}) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setJobs(data.jobs || []);
      setNotice(data.source === "demo" ? "Showing sample jobs. Add a JSearch API key to enable live search." : `Found ${data.jobs?.length || 0} jobs.`);
    } catch(e:any) { setNotice(e.message); }
    setBusy(false);
  }
  async function addJob() {
    if (!jobUrl.trim() || !jobText.trim()) { setNotice("Paste the job URL and job description first."); return; }
    const job: Job = { id: crypto.randomUUID(), title:"Job to review", company:"Employer to verify", country:"Not specified", location:"", salary:"Not specified", description:jobText, url:jobUrl, visa_status:"Not verified" };
    setSelectedJob(job); setTab("builder"); setNotice("Job added to the application builder. Verify employer and visa sponsorship before applying.");
  }
  async function generateLetter() {
    if (!selectedJob) return;
    setBusy(true); setNotice("");
    try {
      const res = await fetch("/api/ai/cover-letter", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ profile, job:selectedJob }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI generation failed");
      setLetter(data.coverLetter);
    } catch(e:any) { setNotice(e.message); }
    setBusy(false);
  }
  async function saveApplication() {
    if (!selectedJob) return;
    setBusy(true);
    const { error } = await supabase.from("applications").insert({ user_id:session.user.id, job_title:selectedJob.title, company:selectedJob.company, job_url:selectedJob.url, status:"Draft", cover_letter:letter });
    setBusy(false); setNotice(error ? error.message : "Draft saved to your tracker. No application was submitted.");
    if (!error) loadApps();
  }
  async function updateStatus(id:string,status:string) {
    await supabase.from("applications").update({status}).eq("id",id);
    loadApps();
  }
  async function signOut() { await supabase.auth.signOut(); setSession(null); }

  if (!session) return <main className="auth-wrap"><div className="auth-card"><div className="brand"><span className="brand-mark">✦</span><span>AI Job Agent</span></div><p className="eyebrow">YOUR GLOBAL CAREER ASSISTANT</p><h1>Find work.<br/><em>Move forward.</em></h1><p className="muted">Search opportunities, check your fit, create tailored applications and track your progress — in one place.</p><div className="auth-fields"><input placeholder="Email address" type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)}/><input placeholder="Password (at least 8 characters)" type="password" value={password} onChange={e=>setPassword(e.target.value)}/><button className="primary full" disabled={busy || !authEmail || password.length<8} onClick={auth}>{busy?"Please wait…":mode==="signup"?"Create free account":"Sign in"}</button></div><p className="switch">{mode==="signup"?"Already have an account?":"New to AI Job Agent?"} <button className="link" onClick={()=>setMode(mode==="signup"?"signin":"signup")}>{mode==="signup"?"Sign in":"Create account"}</button></p>{notice&&<p className="notice">{notice}</p>}<p className="tiny">Your account is private. Never share passport, national ID or payment details in the job description box.</p></div></main>;

  return <main className="shell"><aside className="sidebar"><div className="brand"><span className="brand-mark">✦</span><span>AI Job Agent</span></div><div className="side-label">WORKSPACE</div>{[["jobs","⌕","Find jobs"],["builder","✎","Application builder"],["tracker","▤","My applications"],["profile","◎","My profile"]].map(([id,icon,label])=><button key={id} className={`nav ${tab===id?"active":""}`} onClick={()=>setTab(id)}><span>{icon}</span>{label}</button>)}<div className="side-bottom"><div className="user-chip"><div className="avatar">{(profile.full_name||session.user.email||"U").slice(0,1).toUpperCase()}</div><div><b>{profile.full_name||"Your account"}</b><small>{session.user.email}</small></div></div><button className="nav" onClick={signOut}>↗ Sign out</button></div></aside>
  <section className="main"><header className="topbar"><div><p className="eyebrow">CAREER WORKSPACE</p><h2>{tab==="jobs"?"Find your next opportunity":tab==="builder"?"Application builder":tab==="tracker"?"Application tracker":"Your candidate profile"}</h2></div><span className="secure">● Private workspace</span></header>
  {notice&&<div className="notice banner">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
  {tab==="jobs"&&<><section className="hero"><div><p className="eyebrow light">SMART JOB DISCOVERY</p><h1>Better matches.<br/><em>Less guesswork.</em></h1><p>Search roles across countries and check what matters before you apply.</p></div><div className="hero-orb">✦</div></section><div className="panel"><div className="panel-head"><div><h3>Search jobs</h3><p>Exclude countries you do not want to work in.</p></div><span className="pill">AI assisted</span></div><div className="search-grid"><label>Job keywords<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cleaner, warehouse, farm worker…"/></label><label>Country / region<input value={country} onChange={e=>setCountry(e.target.value)} placeholder="Any country"/></label><button className="primary search-btn" onClick={searchJobs} disabled={busy}>{busy?"Searching…":"Search opportunities →"}</button></div><p className="tiny">Live search requires a configured job-search API. Every result must be independently checked for employer legitimacy and visa sponsorship.</p></div><div className="section-title"><h3>Job opportunities</h3><span>{jobs.length} results</span></div>{jobs.length===0?<div className="empty"><div className="empty-icon">⌕</div><h3>Your next opportunity starts here</h3><p>Run a search, or paste a job description in the application builder to create a tailored application.</p><button className="secondary" onClick={()=>setTab("builder")}>Open application builder</button></div>:<div className="job-list">{jobs.map(job=><article className="job-card" key={job.id}><div className="job-top"><div><span className="job-country">{job.country}</span><h3>{job.title}</h3><p>{job.company} · {job.location}</p></div><span className="pill neutral">{job.visa_status}</span></div><div className="job-bottom"><b>{job.salary||"Salary not stated"}</b><div><a href={job.url} target="_blank" rel="noreferrer" className="text-link">View original ↗</a><button className="secondary small" onClick={()=>{setSelectedJob(job);setTab("builder")}}>Prepare application</button></div></div></article>)}</div>}</>}
  {tab==="builder"&&<div className="two-col"><div className="panel"><div className="panel-head"><div><h3>Add a job</h3><p>Paste the employer's job URL and full description.</p></div></div><label>Job URL<input value={jobUrl} onChange={e=>setJobUrl(e.target.value)} placeholder="https://company.com/careers/job"/></label><label>Job description<textarea rows={9} value={jobText} onChange={e=>setJobText(e.target.value)} placeholder="Paste the complete job advertisement here…"/></label><button className="primary" onClick={addJob}>Use this job →</button><div className="divider"/><h3>Selected job</h3>{selectedJob?<div className="selected"><b>{selectedJob.title}</b><span>{selectedJob.company} · {selectedJob.country}</span><a href={selectedJob.url} target="_blank" rel="noreferrer">Open job advertisement ↗</a></div>:<p className="muted">No job selected yet.</p>}</div><div className="panel"><div className="panel-head"><div><h3>AI cover letter</h3><p>Generated from your profile and the job description.</p></div><span className="pill">AI writer</span></div><button className="primary full" disabled={!selectedJob||busy} onClick={generateLetter}>{busy?"Generating…":"Generate tailored cover letter ✦"}</button><textarea className="letter" rows={17} value={letter} onChange={e=>setLetter(e.target.value)} placeholder="Your tailored cover letter will appear here. You can edit it before saving."/><button className="secondary full" disabled={!selectedJob||!letter} onClick={saveApplication}>Save draft to my tracker</button><p className="tiny">This saves a draft only. It does not submit an application or contact an employer.</p></div></div>}
  {tab==="tracker"&&<div className="panel"><div className="panel-head"><div><h3>Your applications</h3><p>Track drafts and update the status after you apply.</p></div><span className="pill">{apps.length} saved</span></div>{apps.length===0?<div className="empty compact"><h3>No saved applications yet</h3><p>Generate a cover letter and save it to start your tracker.</p></div>:<div className="table-wrap"><table><thead><tr><th>Position</th><th>Employer</th><th>Status</th><th>Job link</th></tr></thead><tbody>{apps.map(a=><tr key={a.id}><td><b>{a.job_title}</b><small>{new Date(a.created_at).toLocaleDateString()}</small></td><td>{a.company}</td><td><select value={a.status} onChange={e=>updateStatus(a.id,e.target.value)}><option>Draft</option><option>Ready to apply</option><option>Applied</option><option>Interview</option><option>Rejected</option><option>Offer</option></select></td><td><a className="text-link" href={a.job_url} target="_blank" rel="noreferrer">Open ↗</a></td></tr>)}</tbody></table></div>}</div>}
  {tab==="profile"&&<div className="panel profile-panel"><div className="panel-head"><div><h3>Candidate profile</h3><p>Keep your information accurate. Never invent experience or qualifications.</p></div><span className="pill">Private</span></div><div className="form-grid"><label>Full name<input value={profile.full_name} onChange={e=>setProfile({...profile,full_name:e.target.value})} placeholder="Your legal name"/></label><label>Nationality<input value={profile.country} onChange={e=>setProfile({...profile,country:e.target.value})} placeholder="e.g. Bangladeshi"/></label><label>Current location<input value={profile.location} onChange={e=>setProfile({...profile,location:e.target.value})} placeholder="City, country"/></label><label>Email<input value={profile.email} disabled/></label><label>Phone<input value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})} placeholder="Include country code"/></label><label>Education<input value={profile.education} onChange={e=>setProfile({...profile,education:e.target.value})} placeholder="Highest completed education"/></label><label>English level<select value={profile.english_level} onChange={e=>setProfile({...profile,english_level:e.target.value})}><option>Basic</option><option>Intermediate</option><option>Fluent</option><option>None</option></select></label><label>Work experience<textarea rows={3} value={profile.experience} onChange={e=>setProfile({...profile,experience:e.target.value})} placeholder="Describe only real work and skills"/></label><label>Countries to exclude<input value={profile.excluded_countries} onChange={e=>setProfile({...profile,excluded_countries:e.target.value})}/></label></div><label className="check"><input type="checkbox" checked={profile.visa_sponsorship} onChange={e=>setProfile({...profile,visa_sponsorship:e.target.checked})}/> I need employer-sponsored work authorization.</label><button className="primary" disabled={busy} onClick={saveProfile}>Save profile</button><p className="tiny">Do not store passport numbers, national ID numbers, passwords or bank details here.</p></div>}
  <footer>AI Job Agent · Built to help candidates apply honestly and safely. Always review an application before submission.</footer></section></main>;
}
