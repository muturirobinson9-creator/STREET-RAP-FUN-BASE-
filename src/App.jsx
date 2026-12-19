import React, { useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import { Music2, Radio, Users, Trophy, Upload, Search, Play, Pause, LogIn, LogOut, Menu, X, Headphones, Disc3, ShieldCheck } from 'lucide-react';

const demo = [
  {id:'demo1', title:'Street Anthem (Demo)', artist_name:'StreetRap Studio', genre:'Trap', audio_url:'', plays:128},
  {id:'demo2', title:'Midnight Cypher (Demo)', artist_name:'Underground Unit', genre:'Boom Bap', audio_url:'', plays:86},
  {id:'demo3', title:'No Co-Sign (Demo)', artist_name:'Independent Minds', genre:'Drill', audio_url:'', plays:64}
];

export default function App(){
  return <h1 style={{color:"lime",background:"black",padding:"40px"}}>STREETRAP FUN BASE IS WORKING!</h1>;
  const [session,setSession]=useState(null), [tracks,setTracks]=useState(demo), [tab,setTab]=useState('Discover');
  const [playing,setPlaying]=useState(null), [query,setQuery]=useState(''), [email,setEmail]=useState(''), [password,setPassword]=useState('');
  const [authOpen,setAuthOpen]=useState(false), [uploadOpen,setUploadOpen]=useState(false), [busy,setBusy]=useState(false), [notice,setNotice]=useState('');
  const [title,setTitle]=useState(''), [artist,setArtist]=useState(''), [genre,setGenre]=useState('Trap'), [audio,setAudio]=useState(null);
  const player=useRef(null);

  useEffect(()=>{ if(!supabase) return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s)); loadTracks(); return ()=>subscription.unsubscribe(); },[]);
  async function loadTracks(){ if(!supabase) return; const {data,error}=await supabase.from('tracks').select('*').order('created_at',{ascending:false}); if(!error && data) setTracks(data.length?data:demo); }
  async function signIn(e){e.preventDefault(); if(!supabase){setNotice('Connect Supabase first using the setup guide.');return;} setBusy(true); const {error}=await supabase.auth.signInWithPassword({email,password}); setBusy(false); setNotice(error?.message||'Signed in.');}
  async function signUp(e){e.preventDefault(); if(!supabase){setNotice('Connect Supabase first using the setup guide.');return;} setBusy(true); const {error}=await supabase.auth.signUp({email,password}); setBusy(false); setNotice(error?.message||'Account created. Check your email if confirmation is enabled.');}
  async function signOut(){await supabase?.auth.signOut();setSession(null);setNotice('Signed out.');}
  async function uploadTrack(e){
    e.preventDefault(); if(!supabase||!session){setNotice('Sign in after connecting Supabase to upload.');return;}
    if(!audio){setNotice('Choose an audio file first.');return;}
    setBusy(true);
    const safe=audio.name.replace(/[^a-zA-Z0-9._-]/g,'_'), path=`${session.user.id}/${Date.now()}-${safe}`;
    const {error:upErr}=await supabase.storage.from('music').upload(path,audio,{upsert:false});
    if(upErr){setBusy(false);setNotice(upErr.message);return;}
    const {data:pub}=supabase.storage.from('music').getPublicUrl(path);
    const {error:dbErr}=await supabase.from('tracks').insert({title,artist_name:artist||session.user.email,genre,audio_url:pub.publicUrl,user_id:session.user.id});
    setBusy(false); if(dbErr){setNotice(dbErr.message);return;} setNotice('Track published.');setUploadOpen(false);setTitle('');setArtist('');setAudio(null);loadTracks();
  }
  const filtered=tracks.filter(t=>(`${t.title} ${t.artist_name} ${t.genre}`).toLowerCase().includes(query.toLowerCase()));
  function play(t){ if(!t.audio_url){setNotice('This is a demo listing. Upload a real audio file to play it.');return;} setPlaying(t); setTimeout(()=>player.current?.play(),50); }
  const nav=[['Discover',Music2],['Videos',Radio],['Artists',Users],['Rap Battles',Trophy],['Community',Users]];
  return <div className="app">
    <header className="topbar"><a className="brand" href="#"><span className="brandmark">SR</span><span>STREETRAP <b>FUN BASE</b><small>THE STREETS HAVE A PLATFORM</small></span></a><div className="top-actions"><button className="ghost" onClick={()=>setAuthOpen(true)}>{session?<><ShieldCheck size={16}/> Account</>:<><LogIn size={16}/> Sign in</>}</button>{session&&<button className="ghost" onClick={signOut}><LogOut size={16}/></button>}<button className="primary" onClick={()=>session?setUploadOpen(true):setAuthOpen(true)}><Upload size={16}/> Upload music</button></div></header>
    <div className="layout"><aside className="sidebar"><div className="side-label">MENU</div>{nav.map(([n,I])=><button key={n} className={`navitem ${tab===n?'active':''}`} onClick={()=>setTab(n)}><I size={18}/>{n}{n!=='Discover'&&<span className="soon">SOON</span>}</button>)}<div className="side-card"><Headphones size={22}/><b>Independent by nature.</b><p>A home for Kenya's next generation of rap.</p></div></aside>
    <main><section className="hero"><div className="eyebrow"><span className="live-dot"/> INDEPENDENT MUSIC • KENYA & BEYOND</div><h1>YOUR SOUND.<br/><em>YOUR STREETS.</em></h1><p>Discover independent artists, stream new sounds and put your music on the map.</p><div className="hero-buttons"><button className="primary" onClick={()=>document.getElementById('music')?.scrollIntoView({behavior:'smooth'})}><Play size={16}/> Explore music</button><button className="outline" onClick={()=>session?setUploadOpen(true):setAuthOpen(true)}>Upload your track</button></div><div className="hero-disc"><Disc3 size={140}/><span>SRFB<br/>KENYA</span></div></section>
    {tab==='Discover'?<section id="music" className="content"><div className="section-head"><div><div className="eyebrow">FRESH FROM THE STREETS</div><h2>Discover music</h2></div><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tracks, artists..."/></div></div><div className="track-list">{filtered.map((t,i)=><div className="track" key={t.id}><div className="cover"><Music2 size={22}/></div><div className="track-info"><b>{t.title}</b><span>{t.artist_name} · {t.genre}</span></div><span className="plays">{t.plays||0} plays</span><button className="play" onClick={()=>play(t)}><Play size={17}/></button></div>)}</div>{filtered.length===0&&<p className="muted">No tracks match your search yet.</p>}</section>:<section className="content empty"><div className="empty-icon"><Music2/></div><h2>{tab} is coming next</h2><p>We're building this feature in stages. Music discovery and artist uploads come first.</p><button className="outline" onClick={()=>setTab('Discover')}>Back to Discover</button></section>}
    <section className="join"><div><div className="eyebrow">BUILD THE MOVEMENT</div><h2>Got bars? Get heard.</h2><p>Create your artist account and put your sound in front of the community.</p></div><button className="primary" onClick={()=>session?setUploadOpen(true):setAuthOpen(true)}>Join the platform <span>↗</span></button></section>
    <footer>© 2026 STREETRAP FUN BASE <span>BUILT FOR THE CULTURE.</span></footer></main></div>
    <audio ref={player} src={playing?.audio_url||''} controls onEnded={()=>setPlaying(null)} className="audio-player"/>
    {notice&&<div className="toast" onClick={()=>setNotice('')}>{notice}<button>×</button></div>}
    {authOpen&&<div className="modal-bg"><form className="modal" onSubmit={signIn}><button type="button" className="close" onClick={()=>setAuthOpen(false)}><X/></button><div className="eyebrow">WELCOME TO THE MOVEMENT</div><h2>Your account</h2><p className="muted">Sign in or create an account to upload music.</p><label>Email</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/><label>Password</label><input required minLength="6" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/><button className="primary full" disabled={busy}>{busy?'Please wait...':'Sign in'}</button><button type="button" className="text-button" onClick={signUp}>New here? Create an account</button></form></div>}
    {uploadOpen&&<div className="modal-bg"><form className="modal" onSubmit={uploadTrack}><button type="button" className="close" onClick={()=>setUploadOpen(false)}><X/></button><div className="eyebrow">DROP YOUR SOUND</div><h2>Upload a track</h2><label>Track title</label><input required value={title} onChange={e=>setTitle(e.target.value)}/><label>Artist name</label><input value={artist} onChange={e=>setArtist(e.target.value)} placeholder="Your artist name"/><label>Genre</label><select value={genre} onChange={e=>setGenre(e.target.value)}><option>Trap</option><option>Drill</option><option>Boom Bap</option><option>Gengetone</option><option>Hip-hop</option><option>Other</option></select><label>Audio file (MP3, WAV, etc.)</label><input required type="file" accept="audio/*" onChange={e=>setAudio(e.target.files?.[0])}/><button className="primary full" disabled={busy}>{busy?'Uploading...':'Publish track'}</button><p className="tiny">Only upload music you own or have permission to distribute.</p></form></div>}
  </div>
}
