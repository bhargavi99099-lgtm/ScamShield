import {useEffect,useState} from 'react';
const API=import.meta.env.VITE_API_URL||'http://localhost:5000';
const fake=`Congratulations! You are selected for Infosys internship without interview. Salary Rs.45000 per month. Pay Rs.1999 registration fee within 2 hours to UPI. Contact infosys.hr2026@gmail.com on WhatsApp. Send Aadhaar and PAN.`;
const genuine=`Dear Student, After your interview, we offer Intern role at TechNova Solutions. HR Manager, hr@technovasolutions.in, Company address: Hyderabad. Joining date and stipend details are mentioned. No fee is required. Website: www.technovasolutions.in`;
export default function App(){
 const [text,setText]=useState(''); const [email,setEmail]=useState(''); const [company,setCompany]=useState(''); const [phone,setPhone]=useState('');
 const [result,setResult]=useState(null); const [reports,setReports]=useState([]); const [search,setSearch]=useState('');
 const [rating,setRating]=useState(0); const [comment,setComment]=useState(''); const [preview,setPreview]=useState(''); const [msg,setMsg]=useState('');
 async function load(q=''){ try{ const r=await fetch(API+'/api/reports?search='+encodeURIComponent(q)); setReports(await r.json()); }catch{ setMsg('Backend not running. Start backend first: cd backend, npm install, npm start'); } }
 useEffect(()=>{load()},[]);
 async function onImage(e){ const f=e.target.files[0]; if(!f) return; setPreview(URL.createObjectURL(f)); setMsg('Reading image text (OCR)...');
   try{ const Tesseract=(await import('tesseract.js')).default; const {data}=await Tesseract.recognize(f,'eng'); setText(data.text); setMsg('Text extracted from image. Check and edit if needed.'); }
   catch{ setMsg('OCR failed. Please type/paste text from image manually.'); } }
 function check(){ const t=(text+' '+email).toLowerCase(); let score=0; const proof=[];
   const add=(cond,pts,label)=>{ if(cond){score+=pts; proof.push(label+' (+'+pts+')');} };
   add(/registration fee|training fee|security deposit|pay rs|pay ₹/.test(t),40,'Fee demanded before joining');
   add(/laptop fee|id card fee|certificate fee/.test(t),30,'Money asked for laptop/ID/certificate');
   add(/upi|qr code/.test(t),30,'Payment to UPI/QR');
   add(/gmail\.com|yahoo\.com|outlook\.com|hotmail\.com/.test(t),30,'Sender email is not company domain');
   add(/whatsapp|telegram/.test(t),20,'Only WhatsApp/Telegram contact');
   add(/within 2 hours|expires today|only.*seats|pay immediately|urgent/.test(t),15,'Urgency pressure');
   add(/without interview|no interview|direct selection/.test(t),20,'Selected without interview');
   add(/aadhaar|pan card|bank details/.test(t),15,'Personal documents asked early');
   const sal=t.match(/(\d{5,6})/); add(sal && Number(sal[1])>=40000 && /intern/.test(t),20,'Unrealistic intern salary');
   const matched=reports.filter(r=> (email && r.email===email) || (company && r.company.toLowerCase().includes(company.toLowerCase())));
   if(matched.filter(r=>r.verdict==='Likely Fake').length>=1){ score+=50; proof.push('Previous fake reports found in database (+50)'); }
   score=Math.min(100,score); const verdict=score<=30?'Low Risk':score<=60?'Suspicious':'Likely Fake';
   setResult({score,verdict,proof:proof.length?proof:['No major red flags found'],matched}); }
 async function submit(){ if(!company||!rating){alert('Enter company and star rating');return;}
   const r=await fetch(API+'/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({company,email,phone,rating,comment,verdict:result?.verdict||'Suspicious',score:result?.score||0})});
   if(r.ok){ setMsg('Report saved in database. Next user will see this as proof.'); load(); } }
 return <div><header><h1>🛡️ ScamShield</h1><p>Rules protect the 1st user. Database + comments protect the next user.</p></header><main>
 <section className="card"><h2>Verify Offer</h2>
 <button onClick={()=>{setText(fake);setEmail('infosys.hr2026@gmail.com');setCompany('Infosys')}}>Load Fake Example</button>
 <button onClick={()=>{setText(genuine);setEmail('hr@technovasolutions.in');setCompany('TechNova Solutions')}}>Load Genuine Example</button>
 <textarea rows="7" placeholder="Paste offer message / email text here" value={text} onChange={e=>setText(e.target.value)}/>
 <label><b>Or upload offer letter image:</b></label><input type="file" accept="image/*,.pdf" onChange={onImage}/>{preview&&<img src={preview} alt="offer preview"/>}
 <input placeholder="Company name" value={company} onChange={e=>setCompany(e.target.value)}/>
 <input placeholder="Sender email" value={email} onChange={e=>setEmail(e.target.value)}/>
 <input placeholder="Phone / UPI (optional)" value={phone} onChange={e=>setPhone(e.target.value)}/>
 <button onClick={check}>Check / Verify</button><button onClick={()=>{setText('');setResult(null);setPreview('')}}>Clear</button><p>{msg}</p></section>
 {result&&<section className="card"><h2 className={result.verdict==='Likely Fake'?'danger':result.verdict==='Low Risk'?'safe':'warn'}>{result.verdict} - Risk Score {result.score}/100</h2>
 <h3>Proof</h3><ul>{result.proof.map((p,i)=><li key={i}>{p}</li>)}</ul>
 {result.matched.length>0&&<><h3>Previous Student Reports</h3>{result.matched.map((r,i)=><p key={i}>⭐{r.rating} {r.company}: {r.comment}</p>)}</>}
 <h3>Rate this offer & add proof for next student</h3>
 {[1,2,3,4,5].map(n=><button key={n} className={'star '+(rating>=n?'on':'')} onClick={()=>setRating(n)}>★</button>)}
 <textarea placeholder="Write your comment / experience" value={comment} onChange={e=>setComment(e.target.value)}/>
 <button onClick={submit}>Submit Rating & Comment</button></section>}
 <section className="card"><h2>Search Previous Reports</h2><input placeholder="Search company / email / phone" value={search} onChange={e=>setSearch(e.target.value)}/>
 <button onClick={()=>load(search)}>Search</button><button onClick={()=>{setSearch('');load()}}>Clear Search</button>
 {reports.map((r,i)=><div key={i}><b>{r.company}</b> - {r.verdict} - ⭐{r.rating}<br/>{r.email} {r.phone}<br/>{r.comment}<hr/></div>)}</section>
 <section className="card"><h2>How It Works / Criteria</h2><p>Fee +40 | Gmail email +30 | Urgency +15 | No interview +20 | Unrealistic salary +20 | Previous fake DB report +50</p><p>0-30 Low Risk, 31-60 Suspicious, 61-100 Likely Fake. Low Risk is not a guarantee; verify on official company website.</p></section>
 </main></div>;
}
