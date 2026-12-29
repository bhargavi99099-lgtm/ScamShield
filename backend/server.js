
require('dotenv').config();
const express=require('express'); const cors=require('cors'); const fs=require('fs'); const path=require('path');
const app=express(); app.use(cors()); app.use(express.json({limit:'2mb'}));
const PORT=process.env.PORT||5000; const DB_FILE=path.join(__dirname,'data','reports.json');
let Report=null, useMongo=false;
async function initDB(){
  if(process.env.MONGODB_URI){
    try{ const mongoose=require('mongoose'); await mongoose.connect(process.env.MONGODB_URI);
      Report=mongoose.model('Report', new mongoose.Schema({company:String,email:String,phone:String,rating:Number,comment:String,verdict:String,score:Number,createdAt:{type:Date,default:Date.now}}));
      useMongo=true; console.log('MongoDB connected'); return;
    }catch(e){ console.log('MongoDB failed, using JSON file storage',e.message); }
  }
  fs.mkdirSync(path.dirname(DB_FILE),{recursive:true});
  if(!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(seed(),null,2));
  console.log('Using JSON file storage: backend/data/reports.json');
}
function seed(){return [
 {id:1,company:'Infosys (Demo Fake)',email:'infosys.hr2026@gmail.com',phone:'',rating:1,comment:'Demo sample: Asked Rs.1999 registration fee on WhatsApp.',verdict:'Likely Fake',score:95,createdAt:new Date().toISOString()},
 {id:2,company:'TCS (Demo Fake)',email:'tcs.training@yahoo.com',phone:'',rating:1,comment:'Demo sample: Asked training fee before joining.',verdict:'Likely Fake',score:90,createdAt:new Date().toISOString()},
 {id:3,company:'TechNova Solutions (Demo)',email:'hr@technovasolutions.in',phone:'',rating:5,comment:'Demo sample: Company domain email, no fee, proper interview.',verdict:'Low Risk',score:10,createdAt:new Date().toISOString()}
];}
async function getReports(){ if(useMongo) return await Report.find().sort({createdAt:-1}).lean(); return JSON.parse(fs.readFileSync(DB_FILE)); }
async function addReport(r){ if(useMongo) return await Report.create(r); const all=await getReports(); r.id=Date.now(); r.createdAt=new Date().toISOString(); all.unshift(r); fs.writeFileSync(DB_FILE,JSON.stringify(all,null,2)); return r; }
app.get('/',(req,res)=>res.json({message:'ScamShield backend running',database:useMongo?'MongoDB':'JSON file demo storage'}));
app.get('/api/reports',async(req,res)=>{ const q=(req.query.search||'').toLowerCase(); let all=await getReports(); if(q) all=all.filter(r=>JSON.stringify(r).toLowerCase().includes(q)); res.json(all); });
app.post('/api/reports',async(req,res)=>{ const {company,email,phone,rating,comment,verdict,score}=req.body; if(!company||!rating) return res.status(400).json({error:'Company and rating required'}); const saved=await addReport({company,email,phone,rating:Number(rating),comment,verdict,score:Number(score||0)}); res.status(201).json(saved); });
app.get('/api/stats',async(req,res)=>{ const all=await getReports(); res.json({total:all.length,likelyFake:all.filter(r=>r.verdict==='Likely Fake').length,lowRisk:all.filter(r=>r.verdict==='Low Risk').length}); });
initDB().then(()=>app.listen(PORT,()=>console.log('Backend running on http://localhost:'+PORT)));
