"use client";
import { useEffect, useState } from "react";

type Tab = "Overview" | "Video Studio" | "Image Studio" | "Projects" | "Admin";
type Project = { id?: string; title?: string; prompt?: string; status?: string; created_at?: string; output_url?: string };

const tools = [
  ["🎬","AI Video","Text-to-video and image-to-video generation"],
  ["🖼️","AI Images","Create and refine visual concepts"],
  ["✂️","Video Editor","Plan cuts, scenes and edits"],
  ["🎙️","Voice Studio","Voiceover workflow integration"],
  ["🎵","Music & Sound","Soundtrack and sound-effect workflow"],
  ["🧑‍🚀","AI Avatar","Avatar and presenter workflow"],
  ["📝","Script Writer","Stories, scripts and shot lists"],
  ["✨","Enhance","Upscale and improve media"],
  ["🌐","Translate","Captions and multilingual text"]
];

export default function Home() {
  const [tab,setTab]=useState<Tab>("Overview");
  const [prompt,setPrompt]=useState("");
  const [mode,setMode]=useState("text");
  const [duration,setDuration]=useState("5");
  const [ratio,setRatio]=useState("16:9");
  const [image,setImage]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [imageResult,setImageResult]=useState("");
  const [videoUrl,setVideoUrl]=useState("");
  const [taskId,setTaskId]=useState("");
  const [taskStatus,setTaskStatus]=useState("");
  const [projects,setProjects]=useState<Project[]>([]);
  const [projectsBusy,setProjectsBusy]=useState(false);

  async function generateImage(){
    setBusy(true);setMessage("Sending image request…");setImageResult("");
    try {
      const r=await fetch("/api/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
      const d=await r.json();if(!r.ok)throw new Error(d.error||"Image generation failed");
      if(!d.image)throw new Error("Provider response did not include an image.");
      setImageResult(`data:image/png;base64,${d.image}`);setMessage("Image returned by the configured provider.");
    } catch(e){setMessage(e instanceof Error?e.message:"Request failed");}
    finally{setBusy(false);}
  }

  async function generateVideo(){
    setBusy(true);setMessage("Submitting video job…");setTaskId("");setVideoUrl("");
    try{
      const form=new FormData();form.append("prompt",prompt);form.append("duration",duration);form.append("ratio",ratio);form.append("mode",mode);
      if(image)form.append("image",image);
      const r=await fetch("/api/video",{method:"POST",body:form});const d=await r.json();
      if(!r.ok)throw new Error(d.error||"Video request failed");
      setTaskId(d.taskId||"");setTaskStatus(d.status||"submitted");
      setMessage("Job submitted. Check its status while the provider processes it.");
    }catch(e){setMessage(e instanceof Error?e.message:"Request failed");}
    finally{setBusy(false);}
  }

  async function checkStatus(){
    if(!taskId)return;setBusy(true);
    try{
      const r=await fetch(`/api/video-status?taskId=${encodeURIComponent(taskId)}`);const d=await r.json();
      if(!r.ok)throw new Error(d.error||"Could not check status");
      setTaskStatus(d.status||"unknown");if(d.videoUrl)setVideoUrl(d.videoUrl);
      setMessage(d.videoUrl?"Video is ready.":"Latest status: "+(d.status||"unknown"));
    }catch(e){setMessage(e instanceof Error?e.message:"Status check failed");}
    finally{setBusy(false);}
  }

  async function loadProjects(){
    setProjectsBusy(true);
    try{
      const r=await fetch("/api/projects");const d=await r.json();
      if(!r.ok)throw new Error(d.error||"Could not load projects");
      setProjects(Array.isArray(d.projects)?d.projects:[]);
    }catch(e){setMessage(e instanceof Error?e.message:"Could not load projects");}
    finally{setProjectsBusy(false);}
  }

  useEffect(()=>{if(tab==="Projects")void loadProjects();},[tab]);

  return <main className="shell">
    <header className="top">
      <a className="brand" href="#" onClick={e=>{e.preventDefault();setTab("Overview");}}>
        <span className="logo">✦</span><span>SAIM AI<small>CREATIVE INTELLIGENCE STUDIO</small></span>
      </a>
      <span className="pill">BUILT FOR CREATORS · OWNER: SAIM</span>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow">YOUR IDEAS. YOUR STUDIO.</span>
        <h1>Make something<br/><em>unforgettable.</em></h1>
        <p>One workspace for cinematic AI video, striking images and creative production.</p>
        <div className="hero-actions">
          <button className="btn primary" onClick={()=>setTab("Video Studio")}>Start creating <span>↗</span></button>
          <button className="btn ghost" onClick={()=>setTab("Projects")}>View projects</button>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="orb orb-a"/><div className="orb orb-b"/><div className="art-core">SAIM<br/><b>AI</b></div><div className="orbit orbit-one"/><div className="orbit orbit-two"/></div>
      <div className="hero-foot"><span>01 / CREATE</span><span>02 / REFINE</span><span>03 / SHARE</span></div>
    </section>

    <nav className="tabs">{(["Overview","Video Studio","Image Studio","Projects","Admin"] as Tab[]).map(t=><button key={t} className={`tab ${tab===t?"active":""}`} onClick={()=>{setTab(t);setMessage("");}}>{t}</button>)}</nav>

    {tab==="Overview"&&<>
      <div className="section-head"><div><span className="eyebrow">THE WORKSPACE</span><h2>Everything starts with an idea.</h2></div><span className="muted">Creative tools · One place</span></div>
      <section className="tool-grid">{tools.map(([ico,name,desc])=><article className="tool-card" key={name}><div className="tool-icon">{ico}</div><h3>{name}</h3><p>{desc}</p><span className="tool-arrow">↗</span></article>)}</section>
      <section className="split-row"><article className="card"><span className="eyebrow">QUICK START</span><h3>Turn a prompt into a scene.</h3><p className="muted">Describe the moment, choose a format, then send it to your configured generation provider.</p><button className="btn primary" onClick={()=>setTab("Video Studio")}>Open video studio</button></article><article className="card card-blue"><span className="eyebrow">YOUR CREATIVE SPACE</span><h3>Made for SAIM.</h3><p>Owner identity and unlimited owner credits are product policies. Secure server-side authorization and provider billing controls must be configured before launch.</p></article></section>
    </>}

    {tab==="Video Studio"&&<section className="studio-layout"><aside className="studio-aside"><span className="eyebrow">GENERATIVE VIDEO</span><h2>Build your next scene.</h2><p className="muted">Write a clear prompt with subject, action, environment, lighting and camera movement.</p><div className="tip"><b>Prompt tip</b><br/>Describe one coherent shot for the most predictable result.</div></aside><div className="card studio-card">
      <label>Generation mode</label><select className="field" value={mode} onChange={e=>setMode(e.target.value)}><option value="text">Text to Video</option><option value="image">Image to Video</option></select>
      <label>Your prompt</label><textarea className="field" rows={6} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="A cinematic, photorealistic shot of…"/>
      {mode==="image"&&<><label>Starting image</label><input className="field" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setImage(e.target.files?.[0]||null)}/></>}
      <div className="grid"><div><label>Duration</label><select className="field" value={duration} onChange={e=>setDuration(e.target.value)}><option value="5">5 seconds</option><option value="10">10 seconds</option><option value="15">15 seconds</option></select></div><div><label>Aspect ratio</label><select className="field" value={ratio} onChange={e=>setRatio(e.target.value)}><option>16:9</option><option>9:16</option><option>1:1</option></select></div></div>
      <button className="btn primary full" disabled={busy||!prompt.trim()||(mode==="image"&&!image)} onClick={generateVideo}>{busy?"Processing…":"Generate video ↗"}</button>
      {taskId&&<div className="status"><b>Generation task</b><br/>ID: {taskId}<br/>Status: {taskStatus}<button className="btn ghost small" disabled={busy} onClick={checkStatus}>Refresh status</button></div>}
      {videoUrl&&<video className="result" controls src={videoUrl}/>}
      {message&&<div className="status" role="status">{message}</div>}
    </div></section>}

    {tab==="Image Studio"&&<section className="studio-layout"><aside className="studio-aside"><span className="eyebrow">GENERATIVE IMAGE</span><h2>Visualise the impossible.</h2><p className="muted">Use detailed prompts to shape the subject, composition, mood, lighting and style.</p></aside><div className="card studio-card"><label>Describe your image</label><textarea className="field" rows={7} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="A photorealistic cinematic scene with…"/><button className="btn primary full" disabled={busy||!prompt.trim()} onClick={generateImage}>{busy?"Generating…":"Generate image ↗"}</button>{message&&<div className="status" role="status">{message}</div>}{imageResult&&<img className="result" src={imageResult} alt="Generated result"/>}</div></section>}

    {tab==="Projects"&&<section><div className="section-head"><div><span className="eyebrow">YOUR LIBRARY</span><h2>Recent projects</h2></div><button className="btn ghost" onClick={loadProjects} disabled={projectsBusy}>{projectsBusy?"Loading…":"Refresh ↻"}</button></div>{projects.length===0?<div className="empty card"><div className="empty-icon">▧</div><h3>No saved projects yet</h3><p className="muted">Projects appear here when the configured backend saves them to your account.</p></div>:<div className="project-grid">{projects.map((p,i)=><article className="card project-card" key={p.id||i}><span className="eyebrow">{p.status||"PROJECT"}</span><h3>{p.title||"Untitled project"}</h3><p className="muted">{p.prompt||"No prompt saved"}</p>{p.created_at&&<small>{new Date(p.created_at).toLocaleString()}</small>}</article>)}</div>}</section>}

    {tab==="Admin"&&<section className="admin-layout"><div><span className="eyebrow">CONTROL CENTRE</span><h2>SAIM · Super Admin</h2><p className="muted">Administrative capabilities must be protected by verified server-side role checks. This screen does not grant admin access by itself.</p></div><div className="admin-grid">{["User management","Subscription plans","Payments & billing","Generation monitoring","Usage analytics","Platform settings"].map(x=><article className="card" key={x}><span className="tool-arrow">↗</span><h3>{x}</h3><p className="muted">Connect and secure this module before enabling it in production.</p></article>)}</div><div className="status">Security note: do not use a public email comparison or client-side flag as an admin permission check.</div></section>}

    <footer className="footer"><span>✦ SAIM AI</span><span>Version 3.0 · Source package · Not deployed</span><span>Secure your keys. Protect your creativity.</span></footer>
  </main>;
}
