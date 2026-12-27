import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, FilePlus2, Upload, ScanText, FileSearch, GitCompare, ShieldCheck, ListChecks, Globe, Send, Bell, Lock, RotateCcw, Play, CheckCircle2 } from 'lucide-react';
import { firms, tender as sample, sampleFiles, requirements, matches, type Tender } from './data';

const nav = [['dash','Dashboard',LayoutDashboard],['create','Create tender',FilePlus2],['upload','Documents',Upload],['process','AI analysis',ScanText],['review','Requirements',FileSearch],['match','Document matching',GitCompare],['report','Eligibility report',ShieldCheck],['prep','Bid preparation',ListChecks],['portal','Portal assistant',Globe],['submit','Submission',Send]] as const;
type Screen = 'unlock' | 'firms' | (typeof nav)[number][0];
const BID = 'UPBID202612280001', DATE = '28 December 2026';
const stages = ['Reading tender documents','Extracting PDF text','Detecting scanned pages','Performing OCR','Identifying tender requirements','AI analysis'];
const tasks = ['Confirm extracted requirements','Upload completion certificate','Verify work experience','Pay tender fee ₹2,500','Arrange EMD ₹50,000','Prepare financial bid (BOQ)'];
const fields = (firm: number, t: Tender) => [['Company name',firms[firm].name],['GSTIN',firms[firm].gst],['Tender number',t.no],['Department',t.dept],['Address','12 Sample Industrial Area, Lucknow'],['Contact','bids@example.com, 90000 00000']];

const Badge = ({ s }: { s: string }) => <span className={`rounded px-2 py-0.5 text-xs font-semibold ${s==='Pass'||s==='Submitted'?'bg-emerald-100 text-emerald-800':s==='Fail'||s==='Missing'?'bg-red-100 text-red-700':'bg-amber-100 text-amber-800'}`}>{s}</span>;
const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => <div className="card !p-0 overflow-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr>{head.map(h=><th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i} className="border-t border-slate-100">{r.map((c,j)=><td key={j} className="px-4 py-3">{c}</td>)}</tr>)}</tbody></table></div>;
const Stats = ({ items }: { items: [string, ReactNode][] }) => <div className="grid grid-cols-4 gap-4">{items.map(([l,v])=><div key={l} className="card"><div className="text-sm text-slate-500">{l}</div><div className="mt-1 text-2xl font-semibold">{v}</div></div>)}</div>;
const Bar = ({ v }: { v: number }) => <div className="h-2 rounded bg-slate-200"><div className="h-2 rounded bg-blue-600 transition-all duration-500" style={{width:`${v}%`}}/></div>;

export default function App() {
  const [run, setRun] = useState(0);
  return <Demo key={run} reset={() => setRun(run + 1)} />;
}

function Demo({ reset }: { reset: () => void }) {
  const [screen, setScreen] = useState<Screen>('unlock');
  const [pw, setPw] = useState('');
  const [firm, setFirm] = useState(0);
  const [t, setT] = useState<Tender>(sample);
  const [files, setFiles] = useState<string[][]>([]);
  const [up, setUp] = useState(0);
  const [step, setStep] = useState(0);
  const [verified, setVerified] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reqs, setReqs] = useState<Record<string,string>>({});
  const [page, setPage] = useState(3);
  const [matching, setMatching] = useState<'idle'|'busy'|'done'>('idle');
  const [open, setOpen] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string,string>>({});
  const [done, setDone] = useState<string[]>([]);
  const [preview, setPreview] = useState(false);
  const [filled, setFilled] = useState(false);
  const [sent, setSent] = useState(false);
  const [declared, setDeclared] = useState(false);
  const go = setScreen;

  useEffect(() => { if (!files.length || up >= 100) return; const id = setTimeout(() => setUp(up + 20), 180); return () => clearTimeout(id); }, [files, up]);
  useEffect(() => { if (screen !== 'process') return; const id = setTimeout(() => step < stages.length ? setStep(step + 1) : go('review'), 800); return () => clearTimeout(id); }, [screen, step]);
  useEffect(() => { if (matching !== 'busy') return; const id = setTimeout(() => setMatching('done'), 1400); return () => clearTimeout(id); }, [matching]);

  const addFiles = (list: string[][]) => { const ok = list.filter(f => /\.(pdf|docx|xlsx)$/i.test(f[0])); if (ok.length) { setFiles(old => [...old, ...ok.filter(f => !old.some(o => o[0] === f[0]))]); setUp(0); } };
  const pick = (l: FileList) => addFiles(Array.from(l).map(f => [f.name, `${Math.ceil(f.size / 1024)} KB`]));

  if (screen === 'unlock') return <div className="grid min-h-screen place-items-center bg-[#0f1f3d]">
    <form className="card w-96 space-y-4 !p-8" onSubmit={e => { e.preventDefault(); if (pw) go('firms'); }}>
      <ShieldCheck size={40} className="text-blue-600"/><h1 className="text-2xl font-semibold">Tender Assistant</h1>
      <input className="in" type="password" autoFocus placeholder="Master password" value={pw} onChange={e => setPw(e.target.value)}/>
      <label className="flex gap-2 text-sm"><input type="checkbox" defaultChecked/>Remember this device</label>
      <button className="btn w-full justify-center" disabled={!pw}><Lock size={16}/>Unlock</button>
      <button type="button" className="ghost w-full justify-center" onClick={() => go('firms')}><Play size={16}/>Start Demo</button>
      <p className="text-xs text-slate-400">Demo Mode. All data is fictional.</p>
    </form></div>;

  if (screen === 'firms') return <div className="grid min-h-screen place-content-center gap-6 p-8"><h1 className="text-2xl font-semibold">Select a firm</h1>
    <div className="grid grid-cols-2 gap-5">{firms.map((f,i) => <button key={f.name} className="card w-96 text-left hover:border-blue-500" onClick={() => { setFirm(i); go('dash'); }}><b>{f.name}</b><p className="mt-2 text-sm text-slate-500">GSTIN {f.gst}<br/>{f.docs} saved documents<br/>{f.active} active tenders</p></button>)}</div></div>;

  const reqRows = requirements(t);
  const count = (s: string) => matches.filter(m => m[2] === s).length;
  const progress = Math.round(done.length / tasks.length * 100);
  const title = screen === 'dash' ? 'Dashboard' : nav.find(n => n[0] === screen)![1];

  const views: Record<(typeof nav)[number][0], () => ReactNode> = {
    dash: () => <>
      {sent && <div className="card flex items-center gap-3 !border-emerald-300 !bg-emerald-50"><CheckCircle2 className="text-emerald-600"/>Demo submission complete. Bid ID {BID}.</div>}
      <Stats items={[['Active tenders',4],['Pending verification',3],['Upcoming deadlines',2],['Missing documents',5]]}/>
      <button className="btn" onClick={() => go('create')}><FilePlus2 size={16}/>Create Tender</button>
      <Table head={['Tender number','Title','Department','Deadline','Status']} rows={[[t.no,t.title,t.dept,t.deadline,<Badge s={sent?'Submitted':'In preparation'}/>],['UP/2026/ABC/002','Annual Network Maintenance','IT Department','2027-01-22',<Badge s="In review"/>],['UP/2026/ABC/003','Supply of CCTV Systems','Home Department','2027-02-03',<Badge s="Draft"/>]]}/>
      {sent && <div className="card text-sm leading-7"><b>Audit history · {firms[firm].name}</b><p>Submitted on {DATE}, Bid ID {BID}<br/>Portal fields filled after user confirmation<br/>Requirements reviewed by user<br/>Tender documents uploaded</p></div>}
    </>,
    create: () => <form className="card max-w-3xl space-y-4" onSubmit={e => { e.preventDefault(); go('upload'); }}>
      {([['no','Tender number'],['title','Tender title'],['dept','Department'],['deadline','Submission deadline'],['desc','Tender description']] as const).map(([k,l]) => <label key={k} className="block text-sm font-medium">{l}<input required className="in mt-1" type={k==='deadline'?'date':'text'} value={t[k]} onChange={e => setT({...t,[k]:e.target.value})}/></label>)}
      <button className="btn">Save Tender</button></form>,
    upload: () => <>
      <div className="card text-sm"><b>{t.title}</b><p className="text-slate-500">{t.no} · {t.dept} · Due {t.deadline}</p></div>
      <label className="card block cursor-pointer !border-2 !border-dashed text-center" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); pick(e.dataTransfer.files); }}><Upload className="mx-auto text-blue-600"/>Drag files here or browse (PDF, DOCX, XLSX)<input hidden multiple type="file" accept=".pdf,.docx,.xlsx" onChange={e => e.target.files && pick(e.target.files)}/></label>
      <button className="ghost" onClick={() => addFiles(sampleFiles)}>Load sample tender files</button>
      {files.map(([n,s]) => <div key={n} className="card !p-3 text-sm"><div className="mb-2 flex justify-between"><b>{n}</b><span>{n.split('.').pop()!.toUpperCase()} · {s} · {up>=100?'Uploaded':`${up}%`}</span></div><Bar v={up}/></div>)}
      <button className="btn" disabled={!files.length || up<100} onClick={() => { setStep(0); go('process'); }}>Analyse documents</button></>,
    process: () => <div className="card mx-auto max-w-2xl space-y-3"><Bar v={step/stages.length*100}/>{stages.map((s,i) => <p key={s} className={`flex gap-3 ${i>step?'text-slate-400':''}`}><CheckCircle2 size={20} className={i<step?'text-emerald-600':i===step?'animate-pulse text-blue-600':''}/>{s}</p>)}</div>,
    review: () => <div className="grid grid-cols-2 gap-5">
      <div className="card bg-slate-100"><div className="mx-auto min-h-[520px] max-w-md bg-white p-8 text-sm leading-7 shadow"><h3 className="mb-4 font-semibold">{t.title}</h3><p>Section {page}. Terms for bidders.</p>{reqRows.filter(r => r[2]===`p.${page}`).map(([l,v]) => <p key={l} className="my-2 bg-yellow-200 px-1">{l}: {reqs[l] ?? v}</p>)}<p>Bidders must submit legible, signed copies of all supporting documents before the deadline.</p></div>
        <div className="mt-3 flex items-center justify-center gap-3 text-sm"><button className="ghost" onClick={() => setPage(Math.max(1,page-1))}>Previous</button>NIT.pdf, page {page} of 5<button className="ghost" onClick={() => setPage(Math.min(5,page+1))}>Next</button></div></div>
      <div className="card space-y-2">{reqRows.map(([l,v,p]) => <label key={l} className="grid grid-cols-[150px_1fr_40px] items-center gap-2 text-sm">{l}<input className="in" readOnly={!editing} value={reqs[l] ?? v} onChange={e => { setReqs({...reqs,[l]:e.target.value}); setVerified(false); }}/><button type="button" className="text-blue-600" onClick={() => setPage(+p.slice(2))}>{p}</button></label>)}
        <div className="flex gap-3 pt-3"><button className="ghost" onClick={() => setEditing(!editing)}>{editing?'Done editing':'Edit'}</button><button className="btn" onClick={() => { setVerified(true); setEditing(false); if (!done.includes(tasks[0])) setDone([...done,tasks[0]]); }}>{verified?'Verified':'Confirm'}</button>{verified && <button className="ghost" onClick={() => go('match')}>Continue to matching</button>}</div></div></div>,
    match: () => <><button className="btn" disabled={matching==='busy'} onClick={() => setMatching('busy')}>{matching==='busy'?'Matching documents…':'Match Documents'}</button>
      <p className="text-sm text-slate-500">Saved documents: PAN, GST, Company Registration, Work Orders, Completion Certificates (older works), Turnover Certificate</p>
      <Table head={['Requirement','Matched company document','Status','Explanation']} rows={matches.map(m => [m[0], matching==='done'?m[1]:'—', matching==='done'?<Badge s={m[2]}/>:'Not checked', matching==='done'?m[3]:'—'])}/>
      {matching==='done' && <button className="btn" onClick={() => go('report')}>View eligibility report</button>}</>,
    report: () => <><Stats items={[['Passed',count('Pass')],['Failed',count('Fail')],['Missing documents',count('Missing')],['Manual review',count('Check Manually')]]}/>
      <p className="text-sm text-slate-500">This report is a preparation aid. It does not determine legal eligibility.</p>
      <Table head={['Requirement','Result','Evidence','Recommended action','']} rows={matches.map(m => [m[0],<Badge s={m[2]}/>,m[3],notes[m[0]]?`Override note: ${notes[m[0]]}`:m[4],<button className="text-blue-600" onClick={() => setOpen(m[0])}>Open</button>])}/>
      {open && <div className="card"><b>Override reason: {open}</b><textarea className="in my-3" value={notes[open] ?? ''} onChange={e => setNotes({...notes,[open]:e.target.value})}/><button className="btn" onClick={() => setOpen(null)}>Save reason</button></div>}
      <button className="btn" onClick={() => go('prep')}>Prepare bid</button></>,
    prep: () => <><Stats items={[['Deadline',t.deadline],['Documents ready','4 of 5'],['Pending tasks',tasks.length-done.length],['Progress',`${progress}%`]]}/><Bar v={progress}/>
      <div className="card text-sm"><b>{t.no}: {t.title}</b><p className="mt-1 text-slate-500">Required attachments: PAN, GST, Turnover Certificate, Work Orders, Completion Certificate, BOQ</p></div>
      <div className="card space-y-3">{tasks.map(k => <label key={k} className="flex gap-3 text-sm"><input type="checkbox" checked={done.includes(k)} onChange={() => setDone(done.includes(k)?done.filter(d=>d!==k):[...done,k])}/>{k}</label>)}</div>
      <button className="btn" onClick={() => go('portal')}>Continue to Portal</button></>,
    portal: () => <div className="overflow-hidden rounded-xl border border-slate-300 bg-white shadow-lg"><div className="bg-slate-200 p-2 text-sm"><div className="mb-2 w-60 rounded-t-md bg-white px-3 py-1">Demo e-Tender Portal</div><div className="rounded-full bg-white px-4 py-1 text-slate-600">← → ⟳ &nbsp; https://etender.demo.example/apply</div></div>
      <div className="grid grid-cols-[1fr_340px] gap-5 p-6"><div className="space-y-3"><h3 className="text-lg font-semibold">Tender application (fictional portal)</h3>{fields(firm,t).map(([l,v]) => <label key={l} className="block text-sm">{l}<input readOnly className={`in mt-1 transition-colors ${filled?'!border-emerald-500 !bg-emerald-50':''}`} value={filled?v:''}/></label>)}{filled && <button className="btn" onClick={() => go('submit')}>Continue to final review</button>}</div>
        <aside className="card h-fit space-y-3 text-sm shadow-xl"><b className="flex gap-2"><ShieldCheck className="text-blue-600" size={18}/>Tender Assistant</b><p><span className="text-emerald-600">● Connected</span><br/>{firms[firm].name}<br/>{t.no}<br/>6 form fields detected</p><button className="ghost" onClick={() => setPreview(true)}>Preview Fields</button>{preview && <>{fields(firm,t).map(([l,v]) => <p key={l}><span className="text-slate-500">{l}</span><br/>{v}</p>)}<button className="btn" onClick={() => setFilled(true)}>{filled?'Filled':'Confirm and Fill'}</button></>}</aside></div></div>,
    submit: () => <div className="max-w-4xl space-y-4"><div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm font-medium">CAPTCHA, OTP, Digital Signature Certificate authorization, payment and final submission must be completed manually by the user.</div>
      {([['Company details',fields(firm,t).filter((_,i)=>i!==2&&i!==3).map(f=>f[1]).join(' · ')],['Tender information',`${t.no} · ${t.title} · ${t.dept}`],['Attachments','PAN, GST, Registration, Work Orders, Turnover Certificate, Completion Certificate (attach manually)'],['Financial bid','BOQ.xlsx: rates to be reviewed and entered by the user']]).map(([h,v]) => <div key={h} className="card text-sm"><b>{h}</b><p>{v}</p></div>)}
      <label className="card flex gap-3 text-sm"><input type="checkbox" checked={declared} onChange={e => setDeclared(e.target.checked)}/>Declaration: I have reviewed the information above.</label>
      <button className="btn" disabled={!declared} onClick={() => setSent(true)}>Submit (simulated)</button>
      {sent && <div className="card !border-emerald-400 text-sm leading-7"><b className="text-lg">Demo acknowledgement</b><p>Bid ID: {BID}<br/>Tender number: {t.no}<br/>Submission date: {DATE}<br/>Status: Submitted (simulation)</p><button className="btn" onClick={() => go('dash')}>Return to dashboard</button></div>}</div>,
  };

  return <div className="flex min-h-screen">
    <aside className="flex w-60 shrink-0 flex-col gap-1 bg-[#0f1f3d] p-3 text-slate-300"><b className="mb-4 flex gap-2 p-2 text-white"><ShieldCheck/>Tender Assistant</b>
      {nav.map(([id,l,I]) => <button key={id} onClick={() => { if (id==='process') setStep(0); go(id); }} className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm ${screen===id?'bg-blue-600 text-white':'hover:bg-white/10'}`}><I size={17}/>{l}</button>)}
      <button className="mt-auto flex gap-2 p-3 text-sm" onClick={reset}><RotateCcw size={16}/>Reset Demo</button><span className="px-3 text-xs text-slate-500">Demo Mode</span></aside>
    <div className="min-w-0 flex-1"><header className="flex justify-end gap-5 border-b border-slate-200 bg-white px-8 py-3 text-sm"><button onClick={() => go('firms')}>{firms[firm].name}</button><button title="Notifications" onClick={() => go('dash')}><Bell size={18}/></button></header>
      <motion.main key={screen} initial={{opacity:0}} animate={{opacity:1}} className="space-y-5 p-8"><div><p className="text-xs text-slate-500">Home / {title}</p><h1 className="text-2xl font-semibold">{title}</h1></div>{views[screen]()}</motion.main></div></div>;
}
