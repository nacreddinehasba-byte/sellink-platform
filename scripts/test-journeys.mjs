// Tests parcours Sellink contre un serveur local (npm start) — base jetable.
const BASE=process.env.BASE||"http://localhost:3000";
let pass=0,fail=0;
const ok=(name,cond)=>{ console.log((cond?"PASS":"FAIL")+" "+name); cond?pass++:fail++; };
async function call(path,{method="GET",body,cookie}={}){
 const r=await fetch(BASE+path,{method,headers:{"Content-Type":"application/json",...(cookie?{cookie}:{})},
  body:body?JSON.stringify(body):undefined});
 const set=r.headers.get("set-cookie"); const data=await r.json().catch(()=>({}));
 return {status:r.status,data,cookie:set?set.split(";")[0]:cookie}; }
const stamp=Date.now();
const co=await call("/api/auth/register",{method:"POST",body:{role:"company",name:"Test Entreprise "+stamp,
 email:`co${stamp}@test.ma`,password:"motdepasse-test-1",city:"Casablanca",sector:"Cosmétiques",bio:"Test",skills:"",languages:"Français",experience:"",phone:"+212612345678",ice:"001122334455667",rc:"123456"}});
ok("register company + session cookie",co.status===200&&!!co.cookie&&co.data.session);
const rep=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Test Commercial "+stamp,
 email:`rep${stamp}@test.ma`,password:"motdepasse-test-1",city:"Rabat",sector:"Cosmétiques",bio:"Test",skills:"Prospection",languages:"Darija, Français",experience:"3 ans",phone:"0612345678"}});
ok("register rep",rep.status===200&&rep.data.session);
const badPhone=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Bad Phone",
 email:`bad${stamp}@test.ma`,password:"motdepasse-test-1",city:"Rabat",sector:"X",phone:"+33612345678"}});
ok("reject non-Moroccan phone",badPhone.status===400);
const dup=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Dup",email:`rep${stamp}@test.ma`,password:"motdepasse-test-1",city:"Rabat",sector:"X"}});
ok("duplicate email rejected",dup.status===409);
const pub=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"publishMission",title:"Mission test "+stamp,sector:"Cosmétiques",city:"Casablanca",description:"Vendre aux boutiques."}});
const mission=pub.data.missions?.find(m=>m.title.includes(String(stamp)));
ok("company publishes mission",pub.status===200&&!!mission);
const repPub=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"publishMission",title:"Interdit",sector:"X",city:"Rabat",description:"x"}});
ok("rep cannot publish mission (403)",repPub.status===403);
const anon=await call("/api/actions",{method:"POST",body:{type:"apply",missionId:mission.id,message:"x"}});
ok("anonymous action rejected (401)",anon.status===401);
const app=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"apply",missionId:mission.id,message:"Je peux commencer lundi."}});
ok("rep applies",app.status===200&&app.data.applications.length===1);
const app2=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"apply",missionId:mission.id,message:"encore"}});
ok("duplicate application rejected",app2.status===409);
const coView=await call("/api/data",{cookie:co.cookie});
ok("company sees application + notification",coView.data.applications.length===1&&coView.data.notifications.length>=1);
const appId=coView.data.applications[0].id;
const wrongDecide=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"decideApplication",id:appId,status:"acceptée"}});
ok("rep cannot decide own application (403)",wrongDecide.status===403);
const accept=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"decideApplication",id:appId,status:"acceptée"}});
ok("company accepts",accept.status===200&&accept.data.applications[0].status==="acceptée");
const msg=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"sendMessage",toId:rep.data.session,text:"Bienvenue, on commence lundi."}});
ok("company messages rep",msg.status===200);
const repView=await call("/api/data",{cookie:rep.cookie});
ok("rep unread message + notification",repView.data.messages.some(m=>!m.read)&&repView.data.notifications.length>=2);
const sale=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"declareSale",missionId:mission.id,amount:10000,clientRef:"Boutique Test "+stamp,evidence:"Facture F-1"}});
const s=sale.data.sales?.[0];
ok("sale declared, commission 1000/700/300",sale.status===200&&s.commissionTotal===1000&&s.repShare===700&&s.platformShare===300&&s.paymentStatus==="à payer");
const dupSale=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"declareSale",missionId:mission.id,amount:10000,clientRef:"Boutique Test "+stamp,evidence:"Facture F-1"}});
ok("duplicate sale rejected",dupSale.status===409);
const repConfirm=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"decideSale",id:s.id,status:"confirmée"}});
ok("rep cannot confirm own sale (403)",repConfirm.status===403);
const confirm=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"decideSale",id:s.id,status:"confirmée"}});
ok("company confirms sale",confirm.status===200&&confirm.data.sales[0].status==="confirmée");
const earlyPay=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"confirmPayment",id:s.id}});
ok("payment not paid before declaration",earlyPay.status===400);
const pay=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"declarePayment",id:s.id}});
ok("company declares payment",pay.status===200&&pay.data.sales[0].paymentStatus==="paiement déclaré");
const paid=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"confirmPayment",id:s.id}});
ok("rep confirms receipt -> payée",paid.status===200&&paid.data.sales[0].paymentStatus==="payée");
const invite=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"inviteRep",repId:rep.data.session,missionId:mission.id}});
ok("company invites rep",invite.status===200);
const login=await call("/api/auth/login",{method:"POST",body:{email:`co${stamp}@test.ma`,password:"motdepasse-test-1"}});
ok("login works",login.status===200&&login.data.session===co.data.session);
const badLogin=await call("/api/auth/login",{method:"POST",body:{email:`co${stamp}@test.ma`,password:"wrong-password"}});
ok("bad login rejected",badLogin.status===401);
const pubView=await call("/api/data");
ok("public view hides applications/messages/sales",pubView.data.applications.length===0&&pubView.data.messages.length===0&&pubView.data.sales.length===0);
ok("public view has no password hashes",!JSON.stringify(pubView.data).includes("passwordHash"));
for(const route of ["/","/missions","/commerciaux","/entreprises","/comment-ca-marche","/faq","/contact","/conditions","/confidentialite","/connexion","/inscription","/dashboard","/messages","/parametres","/a-propos"]){
 const r=await fetch(BASE+route); ok("route "+route+" 200",r.status===200); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
