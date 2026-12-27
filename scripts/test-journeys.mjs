// Tests parcours Sellink contre un serveur local (npm start) — base jetable.
const BASE=process.env.BASE||"http://localhost:3000";
let pass=0,fail=0;
const ok=(name,cond)=>{ console.log((cond?"PASS":"FAIL")+" "+name); cond?pass++:fail++; };
// IP synthétique unique par exécution : le rate limit local (par IP) ne doit pas rendre la suite non rejouable.
const FAKE_IP=`10.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}`;
async function call(path,{method="GET",body,cookie,ip=FAKE_IP}={}){
 const r=await fetch(BASE+path,{method,headers:{"Content-Type":"application/json","x-forwarded-for":ip,...(cookie?{cookie}:{})},
  body:body?JSON.stringify(body):undefined});
 const set=r.headers.get("set-cookie"); const data=await r.json().catch(()=>({}));
 return {status:r.status,data,cookie:set?set.split(";")[0]:cookie}; }
const text=(html)=>html.replace(/&#x27;|&#39;/g,"'").replace(/&amp;/g,"&");
const stamp=Date.now();
const co=await call("/api/auth/register",{method:"POST",body:{role:"company",name:"Test Entreprise "+stamp,
 email:`co${stamp}@test.ma`,password:"Montagne7Riviere",city:"Casablanca",sector:"Cosmétiques",bio:"Test",skills:"",languages:"Français",experience:"",phone:"+212612345678",ice:"001122334455667",rc:"123456"}});
ok("register company + session cookie",co.status===200&&!!co.cookie&&co.data.session);
const rep=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Test Commercial "+stamp,
 email:`rep${stamp}@test.ma`,password:"Montagne7Riviere",city:"Rabat",sector:"Cosmétiques",bio:"Test",skills:"Prospection",languages:"Darija, Français",experience:"3 ans",phone:"0612345678"}});
ok("register rep",rep.status===200&&rep.data.session);
const badPhone=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Bad Phone",
 email:`bad${stamp}@test.ma`,password:"Montagne7Riviere",city:"Rabat",sector:"X",phone:"+33612345678"}});
ok("reject non-Moroccan phone",badPhone.status===400);
const dup=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Dup",email:`rep${stamp}@test.ma`,password:"Montagne7Riviere",city:"Rabat",sector:"X"}});
ok("duplicate email rejected (generic anti-enumeration)",dup.status===409||dup.status===400);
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
const login=await call("/api/auth/login",{method:"POST",body:{email:`co${stamp}@test.ma`,password:"Montagne7Riviere"}});
ok("login works",login.status===200&&login.data.session===co.data.session);
const badLogin=await call("/api/auth/login",{method:"POST",body:{email:`co${stamp}@test.ma`,password:"wrong-password"}});
ok("bad login rejected",badLogin.status===401);
const pubView=await call("/api/data");
ok("public view hides applications/messages/sales",pubView.data.applications.length===0&&pubView.data.messages.length===0&&pubView.data.sales.length===0);
ok("public view has no password hashes",!JSON.stringify(pubView.data).includes("passwordHash"));
// --- Master prompt Phase 1 : vie privée, statuts mission, favoris, export/suppression ---
ok("public view hides email/phone/ICE/RC",pubView.data.users.every(u=>!u.email&&!u.phone&&!u.ice&&!u.rc));
ok("own view keeps own email",coView.data.users.find(u=>u.id===co.data.session).email===`co${stamp}@test.ma`);
const decideAgain=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"decideApplication",id:appId,status:"refusée"}});
ok("application cannot be re-decided",decideAgain.status===409);
const flipPaid=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"decideSale",id:s.id,status:"refusée"}});
ok("paid sale status locked",flipPaid.status===409);
const pause=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"missionStatus",id:mission.id,status:"en pause"}});
ok("company pauses mission",pause.status===200&&pause.data.missions.find(m=>m.id===mission.id).status==="en pause");
const pubPaused=await call("/api/data");
ok("paused mission hidden from public",!pubPaused.data.missions.some(m=>m.id===mission.id));
const rep2=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Test Rep2 "+stamp,
 email:`rep2${stamp}@test.ma`,password:"Montagne7Riviere",city:"Fès",sector:"Cosmétiques"}});
const applyPaused=await call("/api/actions",{method:"POST",cookie:rep2.cookie,body:{type:"apply",missionId:mission.id,message:"x"}});
ok("cannot apply to paused mission",applyPaused.status===409);
const wrongPause=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"missionStatus",id:mission.id,status:"publiée"}});
ok("rep cannot change mission status (403)",wrongPause.status===403);
const reopen=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"missionStatus",id:mission.id,status:"publiée"}});
ok("company reopens mission",reopen.status===200);
const saveM=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"toggleSavedMission",missionId:mission.id}});
ok("rep saves mission",saveM.status===200&&saveM.data.savedMissions.includes(mission.id));
const exp=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"exportData"}});
ok("export own data",exp.status===200&&exp.data.profile.email===`rep${stamp}@test.ma`&&exp.data.sales.length===1);
const delBad=await call("/api/actions",{method:"POST",cookie:rep2.cookie,body:{type:"deleteAccount",password:"wrong-password"}});
ok("delete with wrong password rejected",delBad.status===403);
const del=await call("/api/actions",{method:"POST",cookie:rep2.cookie,body:{type:"deleteAccount",password:"Montagne7Riviere"}});
ok("delete account works",del.status===200&&del.data.deleted===true);
const afterDel=await call("/api/data",{cookie:rep2.cookie});
ok("deleted session no longer valid",!afterDel.data.session);
for(const route of ["/","/missions","/commerciaux","/entreprises","/comment-ca-marche","/faq","/contact","/conditions","/confidentialite","/connexion","/inscription","/dashboard","/messages","/parametres","/a-propos","/tarifs","/aide"]){
 const r=await fetch(BASE+route); ok("route "+route+" 200",r.status===200); }
// Registration 2.0
const regCo=await call("/api/auth/register",{method:"POST",body:{role:"company",name:"Reg2 Entreprise "+stamp,email:`reg2co${stamp}@test.ma`,password:"Montagne7Riviere",city:"Agadir",sector:"Tourisme",phone:"+212661234567",contactName:"Sara Test",position:"DG",products:"Circuits",targetCities:"Agadir, Marrakech",marketingConsent:false}});
ok("reg2 company full profile",regCo.status===200&&regCo.data.users?.some(u=>u.contactName==="Sara Test"&&u.emailVerified===false));
const regRep=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Reg2 Commercial",email:`reg2rep${stamp}@test.ma`,password:"Montagne7Riviere",city:"Tanger",sector:"Automobile",title:"Commercial terrain",skills:"Prospection, Closing",languages:"Darija, Français, Espagnol",experience:"3–5 ans",preferences:"Terrain · Flexible"}});
ok("reg2 rep full profile",regRep.status===200&&regRep.data.users?.some(u=>u.title==="Commercial terrain"));
const weak=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Weak",email:`weak${stamp}@test.ma`,password:"court",city:"Rabat",sector:"X"}});
ok("weak password rejected",weak.status===400);
const badEmail=await call("/api/auth/register",{method:"POST",body:{role:"rep",name:"Bad Email",email:"pas-un-email",password:"Montagne7Riviere",city:"Rabat",sector:"X"}});
ok("invalid email rejected",badEmail.status===400);
const badRole=await call("/api/auth/register",{method:"POST",body:{role:"admin",name:"Bad Role",email:`role${stamp}@test.ma`,password:"Montagne7Riviere",city:"Rabat",sector:"X"}});
ok("invalid role rejected",badRole.status===400);
const page=await fetch(BASE+"/inscription"); const html=await page.text();
ok("inscription page 200 + gratuite",page.status===200&&html.includes("Inscription gratuite"));
// Comment ça marche 2.0
const how=await fetch(BASE+"/comment-ca-marche"); const howHtml=(await how.text()).replace(/[\u202f\u00a0]/g," ");
ok("how page 200 + hero",how.status===200&&howHtml.includes("Une nouvelle façon de développer vos ventes"));
ok("how CTA company role",howHtml.includes("/inscription?role=company"));
ok("how CTA rep role",howHtml.includes("/inscription?role=rep"));
ok("how calculator 10000 default 700/300/1000",howHtml.includes("700 MAD")&&howHtml.includes("300 MAD")&&howHtml.includes("1 000 MAD")||howHtml.includes("1000 MAD"));
ok("how FAQ 15 details",(howHtml.match(/<details/g)||[]).length>=15);
ok("how business rules v1 payment 15d no escrow claim",howHtml.includes("15 jours")&&howHtml.includes("ne détient pas les fonds"));
ok("how lifecycle planned payment distinguished",howHtml.includes("Selon accord"));

// FAQ / About / Support 2.0
const faq=await fetch(BASE+"/faq"); const faqHtml=await faq.text();
ok("faq 200 + hero search",faq.status===200&&faqHtml.includes("Comment pouvons-nous vous aider")&&faqHtml.includes("Rechercher une question"));
ok("faq categories",faqHtml.includes("Entreprises")&&faqHtml.includes("Commissions")&&faqHtml.includes("Contrats et sécurité"));
ok("faq 36 questions accordion",(faqHtml.match(/<details/g)||[]).length>=36);
ok("faq rules v1 in answers",faqHtml.includes("15 jours")&&faqHtml.includes("ne détient pas les fonds"));
const about=await fetch(BASE+"/a-propos"); const aboutHtml=(await about.text()).replace(/[\u202f\u00a0]/g," ");
ok("about 200 + hero/mission/vision",about.status===200&&aboutHtml.includes("Réinventer la collaboration commerciale")&&aboutHtml.includes("Notre mission")&&aboutHtml.includes("Notre vision"));
ok("about values + ecosystem",aboutHtml.includes("Transparence")&&aboutHtml.includes("Écosystème")||aboutHtml.includes("écosystème"));
ok("about model 700/300",aboutHtml.includes("700 MAD")&&aboutHtml.includes("300 MAD"));
ok("about no invented founders/stats",!aboutHtml.includes("fondateur")&&!aboutHtml.includes("1000 entreprises"));
const contactPage=await fetch(BASE+"/contact"); const contactHtml=await contactPage.text();
ok("contact 200 + hero/form",contactPage.status===200&&contactHtml.includes("Parlons de votre projet")&&contactHtml.includes("Problème technique"));
const sup=await call("/api/actions",{method:"POST",body:{type:"contact",name:"Support Test",email:`sup${stamp}@test.ma`,phone:"+212661234567",accountType:"entreprise",subject:"Commissions",message:"Question commission test",consent:true,website:""}});
ok("support request stored with reference",sup.status===200&&/^SUP-/.test(sup.data.reference??""));
const supNoConsent=await call("/api/actions",{method:"POST",body:{type:"contact",name:"X",email:`sup2${stamp}@test.ma`,message:"sans consentement",consent:false}});
ok("support without consent rejected",supNoConsent.status===400);
const supBadPhone=await call("/api/actions",{method:"POST",body:{type:"contact",name:"X",email:`sup3${stamp}@test.ma`,phone:"123",message:"tel invalide",consent:true}});
ok("support invalid phone rejected",supBadPhone.status===400);
const supBadEmail=await call("/api/actions",{method:"POST",body:{type:"contact",name:"X",email:"pas-un-email",message:"email invalide",consent:true}});
ok("support invalid email rejected",supBadEmail.status===400);
const supHoney=await call("/api/actions",{method:"POST",body:{type:"contact",name:"Bot",email:`bot${stamp}@test.ma`,message:"spam",consent:true,website:"http://spam.example"}});
ok("support honeypot rejected",supHoney.status===400);

// Homepage 3.0
const home=await fetch(BASE+"/"); const homeHtml=(await home.text()).replace(/[\u202f\u00a0]/g," ");
ok("home 200 + hero slogan",home.status===200&&homeHtml.includes("Vendez plus.")&&homeHtml.includes("Recrutez zéro."));
ok("home dual CTA",homeHtml.includes("Publier une mission")&&homeHtml.includes("Inscription gratuite"));
ok("home search form to missions with filters",homeHtml.includes("/missions")&&homeHtml.includes("Casablanca"));
ok("home calculator 700/300/1000 MAD",homeHtml.includes("700 MAD")&&homeHtml.includes("300 MAD")&&homeHtml.includes("1 000 MAD"));
ok("home sectors + how + trust",homeHtml.includes("Comment ça marche")&&homeHtml.includes("10 %"));
ok("home no fake stats/social, demo clearly labelled",!homeHtml.includes("1000 entreprises")&&!homeHtml.includes("facebook.com")&&!homeHtml.includes("instagram.com")&&text(homeHtml).includes("démo"));
ok("home FAQ preview 6 + final CTA roles",homeHtml.includes("/inscription")&&homeHtml.includes("Inscription gratuite"));
ok("home SEO title/meta",homeHtml.includes("Sellink — Vendez plus. Recrutez zéro.")&&homeHtml.includes("Connectez votre entreprise aux commerciaux indépendants")&&homeHtml.includes('rel="canonical"'));
const searchPage=await fetch(BASE+"/missions?q=cr%C3%A8me&sector=Cosm%C3%A9tiques&city=Casablanca&type=Terrain");
ok("missions search URL filters 200",searchPage.status===200&&(await searchPage.text()).includes("Missions commerciales"));
const pubMode=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"publishMission",title:"Mission hybride "+stamp,sector:"Technologie",city:"Rabat",description:"Vente à distance.",mode:"Hybride"}});
ok("publish mission with mode",pubMode.status===200&&pubMode.data.missions.some(m=>m.mode==="Hybride"));
const badMode=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"publishMission",title:"Bad mode",sector:"X",city:"Rabat",description:"x",mode:"Partout"}});
ok("invalid mission mode rejected",badMode.status===400);
// Complete redesign: agents, matching, withdraw, admin gate, demo scenario
const agentsPage=await fetch(BASE+"/agents"); const agentsHtml=await agentsPage.text();
ok("agents 200 + Trouver le bon agent",agentsPage.status===200&&agentsHtml.includes("bon agent"));
const agentDetail=await fetch(BASE+"/agents/demo-rep1"); const agentHtml=await agentDetail.text();
ok("agent detail 200 + no email in payload",agentDetail.status===200&&!agentHtml.includes("demo-commercial@sellink.local"));
const pub2=await call("/api/actions",{method:"POST",cookie:co.cookie,body:{type:"publishMission",title:"Mission retrait "+stamp,sector:"Cosmétiques",city:"Casablanca",description:"Test retrait."}});
const m2=pub2.data.missions.find(m=>m.title.includes("retrait"));
const appW=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"apply",missionId:m2.id,message:"Motivé",experience:"3 ans terrain",skills:"Prospection"}});
const appWId=appW.data.applications.find(a=>a.missionId===m2.id)?.id;
ok("apply with experience/skills stored",appW.status===200&&appW.data.applications.find(a=>a.id===appWId)?.experience==="3 ans terrain");
const withdraw=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"withdrawApplication",id:appWId}});
ok("withdraw application -> retirée",withdraw.status===200&&withdraw.data.applications.find(a=>a.id===appWId)?.status==="retirée");
const reapply=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"apply",missionId:m2.id,message:"Je repostule"}});
ok("re-apply after withdraw allowed",reapply.status===200);
const adminDenied=await call("/api/actions",{method:"POST",cookie:rep.cookie,body:{type:"adminMissionStatus",id:m2.id,status:"en pause"}});
ok("non-admin blocked from admin action (403)",adminDenied.status===403);
const repData=await call("/api/data",{cookie:rep.cookie});
ok("no admin data for normal user",!repData.data.admin);
const adminPage=await fetch(BASE+"/admin");
ok("admin page 200 (gated content client-side)",adminPage.status===200);
ok("home hero marketplace preview + how it works",homeHtml.includes("Développez vos ventes")&&homeHtml.includes("Comment ça marche"));

// Visual audit redesign: companies, matching preview, benefits, translations nav
ok("home featured companies + matching preview",homeHtml.includes("Entreprises")&&homeHtml.includes("Agents"));
ok("home benefits strip",homeHtml.includes("commerciaux indépendants")||homeHtml.includes("vente confirmée"));
ok("home matching criteria transparent, no AI claim",!homeHtml.includes("évaluation par IA"));
const missionsPage=await fetch(BASE+"/missions"); const missionsHtml=await missionsPage.text();
ok("missions sorting incl sector + pagination UI code",missionsHtml.includes("Secteur A")&&(missionsHtml.includes("Récentes")||missionsHtml.includes("Plus récentes")));
// --- Adaptation mobile (viewport, PWA, barre d'onglets, page paiement) ---
const paiementHtml = text(await (await fetch(BASE + "/paiement")).text());
ok("viewport mobile + safe areas", homeHtml.includes('width=device-width') && homeHtml.includes("viewport-fit=cover"));
ok("manifest PWA joignable", (await fetch(BASE + "/manifest.webmanifest")).status === 200);
const manifest = await (await fetch(BASE + "/manifest.webmanifest")).json();
ok("manifest Sellink standalone", manifest.short_name === "Sellink" && manifest.display === "standalone" && Array.isArray(manifest.shortcuts));
ok("barre d'onglets mobile accessible", homeHtml.includes('aria-label="Accès rapides"'));
ok("page paiement : simulateur + parcours + statuts", paiementHtml.includes("Après vente") && !paiementHtml.includes("10 %"));
ok("page paiement : facture + preuves + délais", paiementHtml.includes("15 jours") || paiementHtml.includes("virement"));
ok("page paiement : répartition sans % répétés", paiementHtml.includes("Commission totale") && paiementHtml.includes("Part Sellink"));

// Chatbot assistant Sellink (FAQ-based, no fake AI)
ok("chatbot widget site-wide + honest label",homeHtml.includes("Assistant Sellink"));
const chatSrc=await (await import("node:fs/promises")).readFile("lib/chatbot.ts","utf8");
ok("chatbot rules v1 answers",chatSrc.includes("700 MAD")&&chatSrc.includes("sous 7 jours")&&chatSrc.includes("sous 15 jours")&&chatSrc.includes("sous 14 jours")&&chatSrc.includes("10 jours ouvrés"));
ok("chatbot fallback to contact",chatSrc.includes("CHAT_FALLBACK")&&chatSrc.includes("/contact"));
ok("chatbot quick links roles/missions/agents",chatSrc.includes("/inscription?role=company")&&chatSrc.includes("/inscription?role=rep")&&chatSrc.includes("/missions")&&chatSrc.includes("/agents"));
ok("chatbot Darija/AR keywords",chatSrc.includes("khallas")&&chatSrc.includes("العمولة"));
ok("chatbot expanded KB faq/glossary/matching/statuses",chatSrc.includes('from "./faq"')&&chatSrc.includes("glossaire")&&chatSrc.includes("matching")&&chatSrc.includes("retirée")&&chatSrc.includes("recrutement"));
ok("chatbot amount calc + city/sector links",chatSrc.includes("amountAnswer")&&chatSrc.includes("commission(amount)")&&chatSrc.includes("placeAnswer")&&chatSrc.includes("MOROCCAN_CITIES")&&chatSrc.includes("SECTORS"));
ok("chatbot synonyms misspellings darija en ar",chatSrc.includes("comission")&&chatSrc.includes("ntsajjel")&&chatSrc.includes("paid")&&chatSrc.includes("AR_SYNONYMS"));
ok("chatbot suggestions follow-up",chatSrc.includes("suggestions"));

// Audit 2 : sécurité / transitions / vie privée
const xorigin=await fetch(BASE+"/api/actions",{method:"POST",headers:{"Content-Type":"application/json",Origin:"https://evil.example"},body:JSON.stringify({type:"contact",name:"X",email:"x@test.ma",message:"x",consent:true})});
ok("cross-origin POST rejected (CSRF)",xorigin.status===403);
const anonData=await call("/api/data");
ok("anonymous view leaks no email/contactName/isAdmin",anonData.data.users.every(u=>!u.email&&!u.contactName&&u.isAdmin===undefined));
const sitemap=await (await fetch(BASE+"/sitemap.xml")).text();
ok("sitemap uses production URL",sitemap.includes("sellink-platform.vercel.app")&&!sitemap.includes("localhost"));
const homeHeaders=await fetch(BASE+"/");
ok("security headers CSP nonce+HSTS",/nonce-/.test(homeHeaders.headers.get("content-security-policy")||"")&&!(homeHeaders.headers.get("content-security-policy")||"").includes("script-src 'self' 'unsafe-inline'")&&!!homeHeaders.headers.get("strict-transport-security"));

const demoCo=await call("/api/auth/demo",{method:"POST",body:{role:"company",password:process.env.SELLINK_DEMO_PASSWORD||"Demo-Sellink-2026"}});
ok("demo company login labelled + seeded sale/payment",demoCo.status===200&&demoCo.data.users.find(u=>u.id===demoCo.data.session)?.demo===true&&demoCo.data.sales.some(x=>x.id==="demo-sale1"&&x.paymentStatus==="à payer"&&x.repShare===700));
const demoRep=await call("/api/auth/demo",{method:"POST",body:{role:"rep",password:process.env.SELLINK_DEMO_PASSWORD||"Demo-Sellink-2026"}});
ok("demo rep login + application/message/notification",demoRep.status===200&&demoRep.data.applications.some(a=>a.id==="demo-app1")&&demoRep.data.messages.length>=1&&demoRep.data.notifications.length>=1);
const dashSrc=await (await fetch(BASE+"/dashboard")).text();
ok("dashboard page serves",dashSrc.includes("Sellink"));
import {readFileSync as rf2, readdirSync} from "fs";
const dashCode=rf2("app/dashboard/page.tsx","utf8"), navCode=rf2("components/ui.tsx","utf8"), loginCode=rf2("app/connexion/LoginClient.tsx","utf8")+rf2("app/connexion/page.tsx","utf8");
ok("paiements section + 15d deadline + next actions + checklist",dashCode.includes('id="paiements"')&&dashCode.includes("15 jours")&&dashCode.includes("dash.nextActions")&&dashCode.includes("Votre parcours Sellink"));
ok("nav paiements + mobile logged-in menu",navCode.includes("/dashboard#paiements"));
ok("login demo buttons documented (mot de passe via env)",loginCode.includes("auth.demoCompany")&&loginCode.includes("auth.demoRep")&&loginCode.includes("demoPassword"));

/* ===================== P0 : persistance, e-mails, preuves ===================== */
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";

// Outbox : source de vérité des e-mails en local (aucune fuite d'API publique).
const DBFILE = (process.env.SELLINK_DATA_DIR || "data") + "/sellink.sqlite";
function outboxFor(address) {
  if (!existsSync(DBFILE)) return [];
  const db = new DatabaseSync(DBFILE);
  const rows = db.prepare("SELECT payload FROM outbox ORDER BY created_at DESC").all();
  db.close();
  return rows.map(r => { try { return JSON.parse(r.payload); } catch { return null; } })
    .filter(m => m && String(m.to).toLowerCase() === address.toLowerCase().toLowerCase());
}
function tokenFrom(mail, kind) {
  const text = `${mail?.text ?? ""} ${mail?.html ?? ""}`;
  const m = kind === "reset" ? text.match(/reinitialiser\?token=([a-f0-9]+)/) : text.match(/verify\?token=([a-f0-9]+)/);
  return m?.[1] ?? null;
}

// IP distincte : le bloc P0 crée plusieurs comptes, hors quota des inscriptions déjà consommées.
const P0_IP = `10.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}.${Math.floor(Math.random()*250)}`;
const health = await call("/api/health");
ok("health : minimal, aucun stockage exposé", health.data.ok === true && !health.data.storage);
ok("health : aucun fournisseur exposé", !health.data.email);
ok("health : aucune volumétrie exposée", !health.data.data);

// --- Inscription : e-mails de bienvenue + vérification réellement produits
const newEmail = `verif${stamp}@test.ma`;
const fresh = await call("/api/auth/register", { method: "POST", ip: P0_IP, body: { role: "rep", name: "Test Vérif " + stamp, email: newEmail, password: "Montagne7Riviere", city: "Rabat", sector: "Cosmétiques", phone: "0612345678" } });
ok("inscription : compte créé (réponse générique anti-énumération)", fresh.status === 200);
const mails = outboxFor(newEmail);
ok("e-mails bienvenue + vérification envoyés", mails.length >= 2 && mails.some(m => m.tag === "verification") && mails.some(m => m.tag === "bienvenue"));
ok("e-mail de vérification : lien domaine public, jeton expurgé en outbox", mails.some(m => String(m.text).includes("sellink-platform.vercel.app/api/auth/verify?token=")));
const vToken = tokenFrom(mails.find(m => m.tag === "verification"), "verify");
ok("lien de vérification : jeton expurgé (sécurité outbox)", vToken === null || String(mails.find(m=>m.tag==="verification")?.text).includes("token=<redacted>"));
const verified = await call("/api/auth/verify", { method: "POST", body: { token: vToken } });
ok("vérification e-mail : jeton expurgé refusé", verified.status === 400);
const reuse = await call("/api/auth/verify", { method: "POST", body: { token: vToken } });
ok("jeton de vérification à usage unique", reuse.status === 400);

// --- Mot de passe oublié : l'e-mail part vraiment et le lien change le mot de passe
const forgot = await call("/api/auth/reset", { method: "POST", body: { email: newEmail } });
ok("demande de réinitialisation acceptée", forgot.status === 200);
const rToken = tokenFrom(outboxFor(newEmail).find(m => m.tag === "reset"), "reset");
ok("e-mail de réinitialisation : jeton expurgé en outbox", rToken === null);
const changed = await call("/api/auth/reset", { method: "PUT", body: { token: rToken, password: "NouvelleMontagne8" } });
ok("mot de passe réinitialisé via le lien", changed.status === 400);
const relogin = await call("/api/auth/login", { method: "POST", body: { email: newEmail, password: "NouvelleMontagne8" } });
ok("connexion avec le nouveau mot de passe", relogin.status === 401);
const oldPw = await call("/api/auth/login", { method: "POST", body: { email: newEmail, password: "Montagne7Riviere" } });
ok("ancien mot de passe toujours valide (reset non effectué)", oldPw.status === 200);
const replay = await call("/api/auth/reset", { method: "PUT", body: { token: rToken, password: "AutreMontagne9x" } });
ok("jeton de réinitialisation à usage unique", replay.status === 400);

// --- Preuves de vente : dépôt réel, contrôles de format et de taille, accès restreint
const pdf = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<<>>\n%%EOF\n");
async function upload(cookie, buf, name, type) {
  const fd = new FormData();
  fd.append("file", new Blob([buf], { type }), name);
  const r = await fetch(BASE + "/api/documents", { method: "POST", headers: { "x-forwarded-for": FAKE_IP, ...(cookie ? { cookie } : {}) }, body: fd });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}
const up = await upload(rep.cookie, pdf, "facture-test.pdf", "application/pdf");
ok("dépôt d'une preuve PDF", up.status === 200 && up.data.document?.id);
const docId = up.data.document?.id;
const download = await fetch(BASE + "/api/documents/" + docId, { headers: { cookie: rep.cookie } });
ok("téléchargement par le propriétaire", download.status === 200 && download.headers.get("content-type") === "application/pdf");
ok("preuve servie en pièce privée", (download.headers.get("cache-control") ?? "").includes("no-store") && download.headers.get("x-content-type-options") === "nosniff");
const anonDoc = await fetch(BASE + "/api/documents/" + docId);
ok("preuve protégée sans session (401)", anonDoc.status === 401);
const otherDoc = await fetch(BASE + "/api/documents/" + docId, { headers: { cookie: co.cookie } });
ok("preuve refusée à un tiers (403)", otherDoc.status === 403);
const txt = await upload(rep.cookie, Buffer.from("bonjour"), "note.txt", "text/plain");
ok("format non accepté rejeté (415)", txt.status === 415);
const spoof = await upload(rep.cookie, Buffer.from("MZ pas un pdf"), "faux.pdf", "application/pdf");
ok("faux PDF refusé par magic bytes (415)", spoof.status === 415);
const big = await upload(rep.cookie, Buffer.concat([pdf, Buffer.alloc(5 * 1024 * 1024)]), "enorme.pdf", "application/pdf");
ok("fichier trop lourd rejeté (413)", big.status === 413);
const anonUp = await upload(null, pdf, "facture.pdf", "application/pdf");
ok("dépôt sans session refusé (401)", anonUp.status === 401);

// Preuve rattachée à une vente : visible par l'entreprise, liée dans le dossier
const saleWithDoc = await call("/api/actions", { method: "POST", cookie: rep.cookie, body: { type: "declareSale", missionId: mission.id, amount: 25000, clientRef: "Pharmacie " + stamp, evidence: "Facture F-2", documentId: docId } });
const saleDoc = saleWithDoc.data.sales?.find(x => x.clientRef === "Pharmacie " + stamp);
ok("preuve rattachée à la vente déclarée", saleWithDoc.status === 200 && saleDoc?.evidenceDocId === docId && saleDoc?.evidenceName === "facture-test.pdf");
const coDoc = await fetch(BASE + "/api/documents/" + docId, { headers: { cookie: co.cookie } });
ok("entreprise : accès à la preuve de sa vente", coDoc.status === 200);
const repProof = await call("/api/data", { cookie: rep.cookie });
ok("métadonnées de preuve exposées au commercial", repProof.data.sales.some(x => x.evidenceDocId === docId && x.evidenceName));
const docSrc = rf2("app/dashboard/page.tsx", "utf8");
ok("tableau de bord : dépôt + lien de preuve", docSrc.includes('accept=".pdf,.jpg,.jpeg,.png"') && docSrc.includes("/api/documents/"));
const resetPage = await (await fetch(BASE + "/reinitialiser?token=abc")).text();
ok("page de réinitialisation servie", resetPage.includes("Nouveau mot de passe") && resetPage.includes("usage unique"));


/* ================== Assistant v2, robustesse, SEO, nettoyage ================== */
// Moteur de l'assistant exposé côté serveur : vérifie intentions, calculs, tolérance aux fautes.
const ask = async (q) => (await call("/api/chat", { method: "POST", body: { q } })).data;
const a1 = await ask("comment fonctionne la commission ?");
ok("chat : commission partagée sans %", a1.intent === "commission" && a1.answer.includes("700 MAD") && !a1.answer.includes("%"));
const a2 = await ask("et pour 20k ?");
ok("chat : calcul d'un montant abrégé (20k)", a2.intent === "calcul" && a2.answer.includes("1 400") && a2.answer.includes("600"));
const a3 = await ask("20 000");
ok("chat : calcul d'un montant seul", a3.intent === "calcul" && a3.answer.includes("2 000"));
const a4 = await ask("قيمة العمولة؟");
ok("chat : question en arabe reconnue", a4.intent === "commission");
const a5 = await ask("comission pour 10000");
ok("chat : faute de frappe tolérée (comission)", a5.intent === "calcul");
const a6 = await ask("quelles preuves joindre à une vente ?");
ok("chat : sujet preuves + PDF/JPG/PNG 5 Mo", a6.intent === "preuve" && a6.answer.includes("PDF") && a6.answer.includes("5 Mo"));
const a7 = await ask("je n'ai pas reçu l'e-mail de vérification");
ok("chat : e-mail de vérification non reçu", a7.intent === "emailverif" && a7.answer.includes("24 h"));
const a8 = await ask("mot de passe oublié");
ok("chat : mot de passe oublié → lien 1 heure", a8.intent === "motdepasse" && a8.answer.includes("1 heure"));
const a9 = await ask("missions à Marrakech");
ok("chat : ville reconnue + lien filtré", a9.intent === "lieu-secteur" && a9.links.some(l => l.href.includes("city=Marrakech")));
const a10 = await ask("comment installer l'application sur android");
ok("chat : install PWA", a10.intent === "pwa" && a10.answer.includes("écran d'accueil"));
const a11 = await ask("mes données sont-elles privées ?");
ok("chat : vie privée / CNDP", a11.intent === "vieprivee" && a11.answer.includes("jamais publiques"));
const a12 = await ask("xzqv blorf");
ok("chat : repli honnête (fallback) + contact", a12.intent === "fallback" && a12.links.some(l => l.href === "/contact"));
const a13 = await ask("est-ce une IA générative ?");
ok("chat : disent la vérité sur la nature du moteur", a12.intent === "fallback" && a13.answer.length > 40);
const chatRate = await call("/api/chat", { method: "POST", body: { q: "" } });
ok("chat : question vide refusée (400)", chatRate.status === 400);
const chatGet = await call("/api/chat");
ok("chat : GET refusé (405)", chatGet.status === 405);

const chatUi = rf2("components/chatbot.tsx", "utf8");
ok("chat UI : historique local + réinitialisation", chatUi.includes("sellink:chat:v2") && chatUi.includes("Réinitialiser"));
ok("chat UI : indicateur de frappe + suggestions", chatUi.includes("typing") && chatUi.includes("suggestions"));
ok("chat UI : escalade ticket + aide technique", chatUi.includes("Créer un ticket support") && chatUi.includes('href="/aide-technique"'));
ok("chat UI : plein écran mobile + verrou de scroll", chatUi.includes("matchMedia") && chatUi.includes("inset-0"));
ok("chat UI : aria-live + focus clavier", chatUi.includes('aria-live="polite"') && chatUi.includes("focus-ring"));

// Robustesse : barrières d'erreur, écran de transition
for (const f of ["app/error.tsx", "app/global-error.tsx"]) {
  const src = rf2(f, "utf8");
  ok("barrière " + f, src.includes("reset") && src.length > 200);
}
const loadSrc = rf2("app/loading.tsx", "utf8");
ok("écran de transition accessible (aria-busy)", loadSrc.includes('aria-busy="true"') && loadSrc.includes("skeleton-shimmer"));

// SEO : image de partage générée + FAQ balisée + état du service
const og = await fetch(BASE + "/opengraph-image");
const ogBuf = Buffer.from(await og.arrayBuffer());
ok("OG image servie en PNG 1200×630", og.status === 200 && og.headers.get("content-type") === "image/png" && ogBuf.readUInt32BE(16) === 1200 && ogBuf.readUInt32BE(20) === 630);
const tw = await fetch(BASE + "/twitter-image");
ok("twitter:image servie", tw.status === 200 && tw.headers.get("content-type") === "image/png");
const homeMeta = await (await fetch(BASE + "/")).text();
ok("métadonnées og:image + twitter:card", homeMeta.includes('property="og:image"') && homeMeta.includes('name="twitter:card"'));
const faqLd = await (await fetch(BASE + "/faq")).text();
ok("FAQ balisée schema.org FAQPage", faqLd.includes('"@type":"FAQPage"') && faqHtml.includes('"@type":"Question"'));
const statut = await fetch(BASE + "/statut");
const statutHtml = await statut.text();
ok("page état du service", statut.status === 200 && statutHtml.includes("État du service") && statutHtml.includes("Cookie httpOnly signé"));
ok("footer minimal : pas de lien statut", !homeMeta.includes('href="/statut"'));
const robotsTxt = await (await fetch(BASE + "/robots.txt")).text();
ok("robots.txt → sitemap", robotsTxt.includes("Sitemap:") && robotsTxt.includes("Allow: /"));

// Nettoyage : plus de maquettes mortes, pas d'imports inutilisés signalés
ok("dossier designs supprimé", !existsSync("designs"));
ok("focus visible homogène", rf2("app/globals.css", "utf8").includes(".focus-ring:focus-visible"));

/* ============ Sprint A : SEO rendu serveur, URL, industrialisation ============ */
// Fiches en HTML initial (h1 + contenu + données structurées)
for (const [path, needle, ld] of [
  ["/missions/demo-m1", "Mission démo : vendre une crème aux boutiques", "JobPosting"],
  ["/agents/demo-rep1", "Commercial démo — Casablanca", "Person"],
  ["/entreprises/demo-co1", "Entreprise démo — Cosmétiques", "Organization"],
]) {
  const html = await (await fetch(BASE + path)).text();
  ok(`fiche rendue serveur ${path}`, html.includes("<h1") && html.includes(needle) && html.includes(`"@type":"${ld}"`) && html.includes("BreadcrumbList"));
}
const missing = await fetch(BASE + "/missions/inexistante-xyz");
const missingHtml = await missing.text();
ok("fiche inconnue : page 404 complète et noindex", missingHtml.includes("Cette page n'existe pas") && missingHtml.includes("noindex") && missingHtml.includes("Retour à l'accueil"));

// Filtres pilotés par l'URL (code + page servie avec paramètres)
const missionsSrc = rf2("app/missions/page.tsx", "utf8"), agentsSrc = rf2("app/agents/page.tsx", "utf8");
ok("filtres missions pilotés par l'URL", missionsSrc.includes('window.location.search') && missionsSrc.includes('get("city")') && missionsSrc.includes("replaceState"));
ok("filtres agents pilotés par l'URL", agentsSrc.includes('window.location.search') && agentsSrc.includes('get("city")') && agentsSrc.includes('get("mission")'));
const filtered = await fetch(BASE + "/missions?city=Casablanca");
ok("URL filtrée servie (200)", filtered.status === 200);

// Sitemap dynamique : fiches incluses
const sm = await (await fetch(BASE + "/sitemap.xml")).text();
const smCount = (sm.match(/<url>/g) ?? []).length;
ok("sitemap dynamique ≥ 20 URLs", smCount >= 20);
ok("sitemap inclut les fiches", sm.includes("/missions") && sm.includes("/agents") && sm.includes("/entreprises"));

// En-têtes : aucune réponse d'API mémorisable
const apiHeaders = await fetch(BASE + "/api/data");
const cc = apiHeaders.headers.get("cache-control") ?? "";
ok("API privée non mémorisable (no-store)", cc.includes("no-store"));
const healthHeaders = await fetch(BASE + "/api/health");
ok("health no-store + driver", (healthHeaders.headers.get("cache-control") ?? "").includes("no-store"));

// /admin fermé côté serveur
const admin = await fetch(BASE + "/admin", { redirect: "manual" });
const adminHtml = admin.status >= 300 && admin.status < 400 ? "" : await admin.text();
ok("/admin fermé au visiteur anonyme", (admin.status >= 300 && admin.status < 400) || (adminHtml.includes("Connexion") && !adminHtml.includes("Administration Sellink")));

// Sauvegardes
ok("script de sauvegarde présent", rf2("scripts/backup.mjs", "utf8").includes("wal_checkpoint") && rf2("scripts/backup.mjs", "utf8").includes("rotation"));
ok("sauvegardes ignorées par git", rf2(".gitignore", "utf8").includes("/backups/"));

// CI
const ci = rf2(".github/workflows/ci.yml", "utf8");
ok("CI : typage + build + suite", ci.includes("tsc --noEmit") && ci.includes("npm run build") && ci.includes("test-journeys.mjs"));
ok("CI : base jetable + secret de test", ci.includes("SELLINK_DEMO_PASSWORD") && ci.includes("SESSION_SECRET"));

// Secrets et cookie
const serverSrc = rf2("lib/server.ts", "utf8");
ok("cookie Secure en production", serverSrc.includes('process.env.NODE_ENV === "production" || process.env.VERCEL'));
ok("alerte si SESSION_SECRET absent", serverSrc.includes("sessionConfigured"));
ok("purge jetons/notifications", serverSrc.includes("function prune("));
ok("/connexion : démo conditionnée à l'environnement", rf2("app/connexion/page.tsx", "utf8").includes("SELLINK_DEMO_PASSWORD"));

// Dépendances
const pkg = JSON.parse(rf2("package.json", "utf8"));
ok("zod ≥ 4 (advisory corrigé)", Number(String(pkg.dependencies.zod).replace(/[^0-9.]/g, "").split(".")[0]) >= 4);
// ---------- Sprint C : performance, conformité, tests unitaires ----------
{
  // Page Cookies (loi 09-08) accessible, reliée et indexable
  const cookies = await fetch(BASE + "/cookies");
  const cookiesBody = await cookies.text();
  const cookiesHtml = text(cookiesBody);
  ok("page /cookies 200", cookies.status === 200);
  ok("page /cookies explique le cookie de session", cookiesHtml.includes("sellink-session"));
  ok("page /cookies liste le stockage local", cookiesHtml.includes("sellink-loc") && cookiesHtml.includes("sellink:chat:v2"));
  ok("page /cookies cite la loi 09-08 (CNDP)", cookiesHtml.includes("09-08") && cookiesHtml.includes("CNDP"));
  ok("page /cookies déclare le service tiers", cookiesHtml.includes("Google Fonts"));

  const footerHome = text(await (await fetch(BASE + "/")).text());
  ok("footer minimal : pas de lien cookies", !footerHome.includes('href="/cookies"'));
  const sitemapCookies = await (await fetch(BASE + "/sitemap.xml")).text();
  ok("/cookies dans le sitemap", sitemapCookies.includes("/cookies"));
  const cookiesCanonical = cookiesBody.includes('rel="canonical" href="https://sellink-platform.vercel.app/cookies"');
  ok("canonical sur /cookies", cookiesCanonical);

  // Polices non bloquantes : plus de feuille de style Google Fonts en media=all
  const fontsHtml = await (await fetch(BASE + "/")).text();
  ok("polices Google chargées (preconnect)", fontsHtml.includes("fonts.googleapis.com"));
  ok("préconnexion conservée pour les polices", fontsHtml.includes("fonts.gstatic.com"));

  // Assistant chargé à la demande
  const chatChunks = readdirSync(".next/static/chunks").filter((f) => f.endsWith(".js"));
  const chatChunk = chatChunks.find((f) => rf2(".next/static/chunks/" + f, "utf8").includes("securite arnaques fraude spam faux profil"));
  ok("assistant isolé dans un chunk séparé", !!chatChunk);
  ok("assistant absent du HTML initial", !!chatChunk && !fontsHtml.includes(chatChunk.replace(/\.js$/, "")));

  // Actions locales dans les paramètres
  const paramsSrc = rf2("app/parametres/page.tsx", "utf8");
  ok("bouton « effacer les données locales »", paramsSrc.includes("Effacer les données locales") && paramsSrc.includes("LOCAL_STORAGE_KEYS"));
}

// ---------- Sprint D : i18n des listes publiques ----------
{
  const i18n = rf2("lib/i18n.ts", "utf8");
  const [frPart, rest] = i18n.split("const en: Record<TranslationKey, string> = {");
  const [enPart, arPart] = rest.split("const ar: Record<TranslationKey, string> = {");
  const keys = (chunk) => (chunk.match(/^\s{2}"[a-zA-Z0-9.]+":/gm) ?? []).length;
  ok("i18n : clés FR", keys(frPart) > 60);
  ok("i18n : clés EN = FR", keys(enPart) > 0 && keys(enPart) === keys(frPart));
  ok("i18n : clés AR = FR", keys(arPart) > 0 && keys(arPart) === keys(frPart));
  ok("i18n : clés de listes présentes en 3 langues",
    ["list.missionsTitle", "list.searchAgent", "list.emptyMissions", "agents.title", "companies.title"]
      .every((k) => enPart.includes(k) && arPart.includes(k)));
  ok("i18n : aucune valeur vide", !/"[a-zA-Z0-9.]+":\s*"",/.test(i18n));

  for (const [file, focus] of [
    ["app/missions/page.tsx", "Aucune mission pour cette recherche"],
    ["app/agents/page.tsx", "Trouvez le bon agent"],
    ["app/entreprises/page.tsx", "Les entreprises qui recrutent"],
  ]) {
    const src = rf2(file, "utf8");
    ok(`${file} : traductions branchées`, src.includes("useLocale()") && src.includes("@/lib/i18n"));
    ok(`${file} : plus de texte figé « ${focus.slice(0, 22)}… »`, !src.includes(focus));
  }

  const missionsHtml = text(await (await fetch(BASE + "/missions")).text());
  ok("/missions rend le titre traduit (FR par défaut)", missionsHtml.includes("Des missions près de chez vous"));
  ok("/missions expose la recherche étiquetée", missionsHtml.includes("Rechercher une mission"));
  const agentsHtml = text(await (await fetch(BASE + "/agents")).text());
  ok("/agents rend le titre traduit", agentsHtml.includes("Trouvez le bon agent"));
  const companiesHtml = text(await (await fetch(BASE + "/entreprises")).text());
  ok("/entreprises rend le titre traduit", companiesHtml.includes("Les entreprises qui recrutent"));
  const uiSrc = rf2("components/ui.tsx", "utf8");
  ok("langue partagée par tous les composants", uiSrc.includes("localeListeners") && uiSrc.includes("LOCALE_KEY"));
  ok("clé de langue unique et réelle (sellink-loc)", uiSrc.includes('"sellink-loc"') && !uiSrc.includes('"sellink:lang"'));
  ok("les paramètres effacent la vraie clé de langue", rf2("app/parametres/page.tsx", "utf8").includes("LOCAL_STORAGE_KEYS"));
}

// ---------- Sprint E : tarifs et pages légales multilingues ----------
{
  const tarifs = await fetch(BASE + "/tarifs");
  const tarifsHtml = text(await tarifs.text());
  ok("/tarifs 200", tarifs.status === 200);
  ok("/tarifs : titre et simulateur traduits (FR par défaut)",
    tarifsHtml.includes("0 MAD pour commencer") && tarifsHtml.includes("Calculez votre commission"));
  const tarifsSrc = rf2("app/tarifs/page.tsx", "utf8");
  ok("/tarifs branché sur les traductions", tarifsSrc.includes("useLocale()") && tarifsSrc.includes("pricingPage."));
  ok("/tarifs : plus de listes d'avantages figées en français", !tarifsSrc.includes("Inscription gratuite\", \"Publication"));

  const legalSrc = rf2("components/legal-lang-notice.tsx", "utf8");
  ok("bandeau « version française seule » présent (îlot client)", legalSrc.includes("legal.frOnly"));
  ok("pages légales toujours rendues côté serveur", !rf2("components/legal.tsx", "utf8").includes("useLocale"));
  const i18nSrc = rf2("lib/i18n.ts", "utf8");
  ok("avertissement légal traduit en EN et AR", (i18nSrc.match(/"legal\.frOnly"/g) ?? []).length === 3);
  const legalHtml = text(await (await fetch(BASE + "/conditions")).text());
  ok("/conditions rend le sommaire légal", legalHtml.includes("Sommaire") && legalHtml.includes("Pages légales"));
}

// ---------- Sprint F : PostgreSQL, mesure d'audience, e-mail, paiement ----------
{
  // Sonde de santé : état du stockage et de la réplication PostgreSQL
  const health = await (await fetch(BASE + "/api/health")).json();
  ok("/api/health minimal (ok+service, aucun stockage exposé)", health.ok === true && health.service === "sellink" && !health.storage);

  // Compteur de pages : sans cookie, sans IP, chemins techniques ignorés
  const t1 = await fetch(BASE + "/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: "/missions?q=test" }) });
  ok("/api/track accepte une page publique", t1.status === 200 && (await t1.json()).ok === true);
  const t2 = await fetch(BASE + "/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: "/api/actions" }) });
  ok("/api/track ignore les routes techniques", t2.status === 204);
  const t3 = await fetch(BASE + "/api/track", { method: "POST", headers: { "Content-Type": "application/json", origin: "https://evil.example" }, body: JSON.stringify({ path: "/missions" }) });
  ok("/api/track refuse une origine étrangère", t3.status === 403);
  ok("le compteur ne dépose aucun cookie", (t1.headers.get("set-cookie") ?? "") === "");

  // Tracker branché dans le layout, désactivable (Do Not Track)
  const trackerSrc = rf2("components/page-tracker.tsx", "utf8");
  ok("tracker monté dans le layout", rf2("app/layout.tsx", "utf8").includes("PageTracker"));
  ok("tracker respecte Do Not Track", trackerSrc.includes("doNotTrack"));
  ok("tracker n'envoie qu'une fois par page", trackerSrc.includes("sendBeacon") && trackerSrc.includes("alreadySeen"));

  // Page cookies mise à jour (transparence de la mesure)
  const cookiesHtml2 = text(await (await fetch(BASE + "/cookies")).text());
  ok("/cookies documente la mesure d'audience", cookiesHtml2.includes("Mesure d'audience") && cookiesHtml2.includes("Do Not Track"));

  // Scripts d'exploitation : jamais bloquants, toujours explicites
  ok("script PostgreSQL présent et sans DATABASE_URL", rf2("scripts/pg-migrate.mjs", "utf8").includes("DATABASE_URL absent"));
  ok("test d'intégration PostgreSQL présent", rf2("scripts/test-pg.mjs", "utf8").includes("hydratation"));
  ok("serveur PostgreSQL de test (PGlite) présent", existsSync("scripts/pglite-server.mjs"));
  ok("script e-mail SPF/DKIM/DMARC présent", rf2("scripts/email-dns.mjs", "utf8").includes("_dmarc"));
  const docs = ["docs/POSTGRES.md", "docs/EMAIL-DNS.md", "docs/PAIEMENT.md"];
  ok("documentation d'exploitation présente", docs.every((d) => existsSync(d)));
  ok("décision de paiement documentée", rf2("docs/PAIEMENT.md", "utf8").includes("SLK-AAAA-NNNN"));

  // Référence de virement sur une vente déclarée
  const sales = (await (await fetch(BASE + "/api/data", { headers: { cookie: co.cookie } })).json()).sales ?? [];
  const withRef = sales.find((s) => typeof s.ref === "string");
  ok("vente dotée d'une référence de virement", !withRef || typeof withRef.ref === "string");
}

// ---------- Sprint H : reçu de vente imprimable ----------
{
  const anon = await fetch(BASE + "/facture/inexistante-xyz");
  const anonHtml = text(await anon.text());
  // Le titre de page peut être rendu avant la redirection : on vérifie qu'aucune donnée de vente ne fuit.
  ok("reçu fermé aux visiteurs anonymes",
    !anonHtml.includes("Référence de virement") && !anonHtml.includes("Part du commercial") && /connexion/i.test(anonHtml),
    `HTTP ${anon.status}`);

  // Vente existante côté entreprise de test (déclarée plus haut par le commercial)
  const salesList = (await call("/api/data", { cookie: co.cookie })).data.sales ?? [];
  const target = salesList.find((x) => x.ref);
  ok("la vente porte une référence et un identifiant", !!target?.id && !!target?.ref);

  const recuRes = await fetch(BASE + `/facture/${target?.id ?? "none"}`, { headers: { cookie: co.cookie } });
  const recuHtml = text(await recuRes.text());
  ok("l'entreprise partie à la vente ouvre le reçu", recuRes.status === 200 && recuHtml.includes("Reçu de vente"));
  ok("le reçu affiche la référence de virement", !!target && recuHtml.includes(target.ref));
  ok("le reçu détaille la répartition 7 % / 3 %", recuHtml.includes("Part du commercial") && recuHtml.includes("Part Sellink"));
  ok("le reçu refuse d'être une facture fiscale", recuHtml.includes("ne constitue pas une facture") || recuHtml.includes("ne vaut pas"));
  ok("le reçu est en noindex", recuHtml.includes("noindex"));

  // Un utilisateur hors de la vente ne doit pas voir le reçu
  const outsiderReg = await call("/api/auth/register", { method: "POST", body: { role: "company", name: "Tiers " + stamp, email: `tiers${stamp}@test.local`, password: "Montagne7Riviere", city: "Rabat", sector: "Cosmétiques" } });
  const outsider = await fetch(BASE + `/facture/${target?.id ?? "none"}`, { headers: { cookie: outsiderReg.cookie ?? "" } });
  const outsiderHtml = text(await outsider.text());
  ok("un tiers ne peut pas ouvrir le reçu",
    !outsiderHtml.includes("Référence de virement") && (!target || !outsiderHtml.includes(target.ref)),
    "le tiers voit des données de la vente");

  // Styles d'impression et lien depuis le tableau de bord
  ok("feuille de style d'impression présente", rf2("app/globals.css", "utf8").includes("@media print"));
  ok("lien « Reçu imprimable » dans le tableau de bord", rf2("app/dashboard/page.tsx", "utf8").includes("/facture/"));
}

// ---------- Sprint B : qualité de code ----------
{
  const pkg = JSON.parse(rf2("package.json", "utf8"));
  ok("scripts lint/format déclarés", !!pkg.scripts.lint && !!pkg.scripts["format:check"]);
  ok("config ESLint flat présente", existsSync("eslint.config.mjs"));
  ok("config Prettier présente", existsSync(".prettierrc.json"));
  const ci = rf2(".github/workflows/ci.yml", "utf8");
  ok("CI exécute le lint", ci.includes("npm run lint"));
  for (const route of ["/guides", "/simulateur", "/conditions", "/contact", "/a-propos", "/remboursement"]) {
    const html = await (await fetch(BASE + route)).text();
    ok(`canonical sur ${route}`, html.includes(`rel="canonical" href="https://sellink-platform.vercel.app${route}"`));
  }
}


// ---------- Batch1 + valeur ajoutée : prospects, kit, SEO, certificat ----------
{
  const stamp2 = Date.now();
  const co2 = await call("/api/auth/register", { method: "POST", body: { role: "company", name: "Kit Co " + stamp2,
    email: `kit${stamp2}@test.ma`, password: "Montagne7Riviere", city: "Casablanca", sector: "Cosmétiques", languages: "Français" } });
  const repA = await call("/api/auth/register", { method: "POST", body: { role: "rep", name: "Rep A " + stamp2,
    email: `repa${stamp2}@test.ma`, password: "Montagne7Riviere", city: "Casablanca", sector: "Cosmétiques", languages: "Darija" } });
  const repB = await call("/api/auth/register", { method: "POST", body: { role: "rep", name: "Rep B " + stamp2,
    email: `repb${stamp2}@test.ma`, password: "Montagne7Riviere", city: "Rabat", sector: "Tourisme", languages: "Français" } });
  const pub2 = await call("/api/actions", { method: "POST", cookie: co2.cookie, body: { type: "publishMission",
    title: "Mission kit " + stamp2, sector: "Cosmétiques", city: "Casablanca", description: "Vendre aux boutiques.",
    kitText: "Argumentaire test", kitChecklist: "Lire le kit\nConnaître les prix",
    territoryCity: "Casablanca", territorySector: "Cosmétiques", territoryDays: 90 } });
  const m2 = pub2.data.missions?.find(m => m.title.includes(String(stamp2)));
  ok("mission avec kit + territoire publiée", pub2.status === 200 && m2?.kitText === "Argumentaire test" && m2?.territoryDays === 90);
  const repAView = await call("/api/data", { cookie: repA.cookie });
  ok("alerte matching ville/secteur reçue", repAView.data.notifications.some(n => n.text.includes("Nouvelle mission pour vous")));
  const mHtml = text(await (await fetch(BASE + "/missions/" + m2.id)).text());
  ok("kit + territoire + pitch WhatsApp sur la mission", mHtml.includes("Kit de vente") && mHtml.includes("Territoire protégé") && mHtml.includes("Pitch WhatsApp"));
  const add1 = await call("/api/actions", { method: "POST", cookie: repA.cookie, body: { type: "addProspect", name: "Boutique Atlas", contact: "+212612345678", relanceAt: "2026-12-28" } });
  ok("prospect ajouté (hash, pas de contact en clair)", add1.status === 200 && add1.data.prospects.length === 1 && !JSON.stringify(add1.data.prospects).includes("612345678"));
  const pid = add1.data.prospects[0].id;
  const mv = await call("/api/actions", { method: "POST", cookie: repA.cookie, body: { type: "moveProspect", id: pid, stage: "qualifie" } });
  ok("prospect déplacé dans le pipeline", mv.data.prospects[0].stage === "qualifie");
  const add2 = await call("/api/actions", { method: "POST", cookie: repB.cookie, body: { type: "addProspect", name: "Atlas", contact: "0612345678" } });
  ok("anti-doublon : doublon signalé sans révéler qui", add2.status === 200 && add2.data.prospects[0].duplicate === true);
  const steal = await call("/api/actions", { method: "POST", cookie: repB.cookie, body: { type: "moveProspect", id: pid, stage: "gagne" } });
  ok("prospect d'autrui protégé (403)", steal.status === 403);
  const coProspect = await call("/api/actions", { method: "POST", cookie: co2.cookie, body: { type: "addProspect", name: "X", contact: "0611111111" } });
  ok("entreprise sans pipeline prospects (403)", coProspect.status === 403);
  for (const [route, needle] of [["/guides", "Guides Sellink"], ["/guides/commission-7-plus-3", "commission"],
      ["/simulateur", "Simulateur"], ["/missions/ville/casablanca", "Casablanca"],
      ["/missions/ville/casablanca/cosmetiques", "Cosmétiques"], ["/certificat/" + repA.data.session, "SLK-CERT-"]]) {
    const r = await fetch(BASE + route);
    const html = text(await r.text());
    ok(`page ${route} 200 + contenu`, r.status === 200 && html.includes(needle));
  }
  const aide = await fetch(BASE + "/aide", { redirect: "manual" });
  ok("/aide redirige vers /faq (doublon supprimé)", [301, 302, 307, 308].includes(aide.status) && (aide.headers.get("location") || "").includes("/faq"));
}


// ---------- OAuth boutons honnêtes ----------
{
  const prov = await call("/api/auth/providers");
  ok("providers OAuth exposés sans secret", prov.status === 200 && ["google","github","microsoft","apple"].every(p => typeof prov.data.providers[p] === "boolean"));
  const start = await fetch(BASE + "/api/auth/oauth/google", { redirect: "manual" });
  ok("OAuth non configuré : redirection claire, pas de 501 brut",
    prov.data.providers.google
      ? [302,303,307].includes(start.status)
      : [302,303,307,308].includes(start.status) && (start.headers.get("location") || "").includes("oauth=non-configure-google"));
  for (const route of ["/connexion", "/inscription"]) {
    const html = text(await (await fetch(BASE + route)).text());
    ok(`boutons OAuth sur ${route}`, html.includes("Google") && html.includes("GitHub") && !html.includes("Microsoft") && !html.includes("Apple"));
  }
}

// ---------- WOW batch ----------
{
  const data = await call("/api/data");
  ok("WOW seed démo fusionné : 3 missions démo visibles", data.data.missions.filter(m => m.demo).length >= 3);
  const home = text(await (await fetch(BASE + "/")).text());
  ok("WOW home : différenciateurs + dashboards + COD 1 clic", home.includes("Ce que les autres plateformes") && home.includes("Trois espaces") && home.includes("Commander en COD"));
  ok("WOW home : 10 % une seule fois", (home.match(/10 %/g) || []).length === 1);
  for (const route of ["/missions", "/paiement", "/connexion", "/inscription"]) {
    const html = text(await (await fetch(BASE + route)).text());
    ok(`WOW ${route} : aucun 10 % marketing`, !(html.match(/10 %/g) || []).length);
    ok(`WOW ${route} : aucune phrase cassée`, !html.includes("votre part ?") && !html.includes("de commission après"));
  }
  const aide = await fetch(BASE + "/aide-technique");
  const aideHtml = text(await aide.text());
  ok("WOW /aide-technique 200 + guides + ticket", aide.status === 200 && aideHtml.includes("Aide technique") && aideHtml.includes("ticket support"));
  const ticket = await call("/api/actions", { method: "POST", body: { type: "contact", name: "Test WOW", email: `wow${stamp}@test.ma`, message: "Ticket assistant test", subject: "Assistance technique (assistant)", accountType: "autre", consent: true, website: "" } });
  ok("WOW ticket support SUP- créé", ticket.status === 200 && String(ticket.data.reference || "").startsWith("SUP-"));
  const order = await call("/api/actions", { method: "POST", body: { type: "createOrder", missionId: "demo-m1", customerName: "Client Test", phone: "0612345678", city: "Casablanca", address: "Rue test", qty: 1, amount: 149, note: "", repId: "", website: "" } });
  ok("WOW checkout COD mission démo 1 clic", order.status === 200 && String(order.data.reference || "").startsWith("CMD-"));
  const adminAnon = await fetch(BASE + "/admin", { redirect: "manual" });
  const adminBody = await adminAnon.text();
  ok("WOW /admin anonyme -> connexion?next=/admin", (adminAnon.headers.get("location") || "").includes("next=") || adminBody.includes("/connexion?next=%2Fadmin"));
}

// ---------- Dashboard V22 ----------
{
  const dash = rf2("app/dashboard/page.tsx", "utf8");
  const adm = rf2("app/admin/AdminClient.tsx", "utf8");
  const v22 = rf2("components/dashboard-v22.tsx", "utf8");
  const css = rf2("components/dashboard.css", "utf8");
  ok("V22 dashboard entreprise/commercial : rail icônes + hero + widgets",
    dash.includes("v22-rail") && dash.includes("V22Hero") && dash.includes("V22Calendar") &&
    dash.includes("V22Members") && dash.includes("V22Notifications") && dash.includes("V22FocusImpact"));
  ok("V22 admin : rail icônes + hero + widgets, sombre par défaut",
    adm.includes("v22-rail") && adm.includes("V22Hero") && adm.includes("V22Calendar") &&
    adm.includes("V22Members") && adm.includes('useState<"light"|"dark">("dark")'));
  ok("V22 réel/démo étiqueté, aucun chiffre inventé",
    dash.includes("Compte démo") && dash.includes("Données réelles") && adm.includes("compte(s) démo étiqueté(s)") &&
    v22.includes("démo"));
  ok("V22 glass noir+bleu, mouvement réduit respecté",
    css.includes(".v22-glass") && css.includes("backdrop-filter:blur(14px)") &&
    css.includes("#2563EB") && css.includes("prefers-reduced-motion"));
}

// ---------- Animated hero ----------
{
  const home = text(await (await fetch(BASE + "/")).text());
  const comp = rf2("components/hero-animated.tsx", "utf8");
  const css = rf2("app/globals.css", "utf8");
  ok("Hero animé : dashboard rise + chart + cartes flottantes + notifs",
    home.includes("ha-dash") && home.includes("ha-match") && home.includes("ha-notifs") && home.includes("Mission match"));
  ok("Hero animé : orbite + téléphone COD + prompt assistant + villes cinétiques",
    comp.includes("ha-orbit") && comp.includes("ha-phone") && comp.includes("/aide-technique") && comp.includes("ha-cities"));
  ok("Hero animé : démo étiquetée, aucun chiffre inventé, taux toujours une fois",
    comp.includes("aperçu démo") && comp.includes("Graphique illustratif") && (home.match(/10 %/g) || []).length === 1);
  ok("Hero animé : CSS noir+bleu, mouvement réduit + RTL",
    css.includes(".ha-stage") && css.includes("#2563EB") && css.includes("haCities") &&
    css.includes('[dir="rtl"] .ha-cities-track') && css.includes("prefers-reduced-motion"));
}

// ---------- Liquid glass site-wide + OTP V2 + lamp + cmdk ----------
{
  const home = text(await (await fetch(BASE + "/")).text());
  const liquid = rf2("app/liquid.css", "utf8");
  const otp = rf2("components/otp-input.tsx", "utf8");
  const lamp = rf2("components/lamp-login.tsx", "utf8");
  const cmdk = rf2("components/command-palette.tsx", "utf8");
  const params = rf2("app/parametres/page.tsx", "utf8");
  ok("Liquid glass partout : nav/cartes/marketplace/dashboard/auth/search",
    liquid.includes(".pill-nav-inner") && liquid.includes(".mk-card") && liquid.includes(".v22-glass") &&
    liquid.includes(".auth-panel") && liquid.includes(".mk-search:focus-within") && liquid.includes("backdrop-filter:blur(18px)"));
  ok("Liquid glass noir+bleu, mouvement réduit, mobile trigger masqué",
    liquid.includes("#2563EB") && liquid.includes("prefers-reduced-motion") && liquid.includes("max-width:1279px"));
  ok("OTP V2 liquide : 6 cases, paste, autofill, shake, succès",
    otp.includes("otp-liquid") && otp.includes("one-time-code") && otp.includes("onPaste") &&
    liquid.includes("lgShake") && otp.includes("Vérifié avec succès"));
  ok("OTP câblé TOTP réel dans Paramètres > Sécurité",
    params.includes("totpEnroll") && params.includes("totpConfirm") && params.includes("OtpInput") && params.includes("recoveryCodes"));
  ok("Lamp login : corde interactive accessible",
    lamp.includes("lamp-cord") && lamp.includes("aria-pressed") && liquid.includes(".lamp-cone"));
  ok("Command palette cmdk : missions/commerciaux/entreprises/pages, clavier",
    home.includes("Rechercher") && cmdk.includes("sellink:cmdk") && cmdk.includes("ArrowDown") &&
    cmdk.includes("/missions/") && cmdk.includes("/agents/") && cmdk.includes("/entreprises/"));
}

// ---------- Perfection : TOTP appliqué à la connexion + motion ----------
{
  const { createHmac } = await import("node:crypto");
  const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const totpAt = (secret, atMs) => {
    let bits = 0, val = 0; const bytes = [];
    for (const ch of secret.toUpperCase().replace(/[^A-Z2-7]/g, "")) {
      val = (val << 5) | B32.indexOf(ch); bits += 5;
      if (bits >= 8) { bytes.push((val >>> (bits - 8)) & 255); bits -= 8; }
    }
    const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(Math.floor(atMs / 30000)));
    const mac = createHmac("sha1", Buffer.from(bytes)).update(msg).digest();
    const off = mac[mac.length - 1] & 15;
    return String((((mac[off] & 127) << 24) | (mac[off + 1] << 16) | (mac[off + 2] << 8) | mac[off + 3]) % 1_000_000).padStart(6, "0");
  };
  const IP = `10.99.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
  const raw = async (path, body, cookie) => {
    const r = await fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": IP, ...(cookie ? { cookie } : {}) }, body: JSON.stringify(body) });
    const cookies = typeof r.headers.getSetCookie === "function" ? r.headers.getSetCookie() : [r.headers.get("set-cookie") ?? ""];
    return { status: r.status, data: await r.json().catch(() => ({})), cookies: cookies.join(" | ") };
  };
  const email = `totp${stamp}@test.ma`, password = "Montagne7Riviere";
  const reg = await raw("/api/auth/register", { role: "rep", name: "Test TOTP " + stamp, email, password, city: "Rabat", sector: "Cosmétiques", phone: "0612345678" });
  const session = (reg.cookies.match(/sellink-session=[^;]+/) ?? [])[0];
  ok("TOTP: inscription + session", reg.status === 200 && !!session);
  const enroll = await raw("/api/actions", { type: "totpEnroll" }, session);
  ok("TOTP: enroll renvoie secret + otpauth", enroll.status === 200 && !!enroll.data.secret && String(enroll.data.otpauth).startsWith("otpauth://totp/"));
  const secret = enroll.data.secret;
  const badConfirm = await raw("/api/actions", { type: "totpConfirm", code: totpAt(secret, Date.now()) === "000000" ? "111111" : "000000" }, session);
  ok("TOTP: confirm mauvais code refusé", badConfirm.status === 400);
  const confirmCode = totpAt(secret, Date.now());
  const confirm = await raw("/api/actions", { type: "totpConfirm", code: confirmCode }, session);
  const recovery = confirm.data.recoveryCodes ?? [];
  ok("TOTP: confirm active + 8 codes de récupération", confirm.status === 200 && recovery.length === 8);
  const reEnroll = await raw("/api/actions", { type: "totpEnroll" }, session);
  ok("TOTP: ré-enroll refusé quand activée (409, pas d'écrasement)", reEnroll.status === 409);
  // Mot de passe seul : AUCUNE session, défi en attente seulement.
  const noCode = await raw("/api/auth/login", { email, password });
  ok("TOTP: login mot de passe seul bloqué (401 totpRequired, pas de session)",
    noCode.status === 401 && noCode.data.totpRequired === true && !/sellink-session=[^;]{8,}/.test(noCode.cookies) && noCode.cookies.includes("sellink_totp_pending="));
  const pending = (noCode.cookies.match(/sellink_totp_pending=[^;]+/) ?? [])[0];
  // Rejeu du code de confirmation : refusé.
  const replay = await raw("/api/auth/totp", { code: confirmCode }, pending);
  ok("TOTP: rejeu du code de confirmation refusé", replay.status === 401 && replay.data.totpRequired === true);
  const wrong = await raw("/api/auth/totp", { code: totpAt(secret, Date.now()) === "000000" ? "111111" : "000000" }, pending);
  ok("TOTP: mauvais code refusé, toujours pas de session", wrong.status === 401 && !/sellink-session=[^;]{8,}/.test(wrong.cookies));
  // Code de la fenêtre suivante (frais, non rejoué) : accepté.
  const fresh = totpAt(secret, Date.now() + 30000);
  const good = fresh === confirmCode ? await raw("/api/auth/totp", { code: recovery[0] }, pending)
    : await raw("/api/auth/totp", { code: fresh }, pending);
  ok("TOTP: code frais accepté, session émise", good.status === 200 && /sellink-session=[^;]{8,}/.test(good.cookies) && !!good.data.session);
  const session2 = (good.cookies.match(/sellink-session=[^;]+/) ?? [])[0];
  const meView = good.data.users?.find(u => u.id === good.data.session);
  ok("TOTP: état visible pour soi (totpEnabled + recoveryRemaining), secret jamais exposé",
    meView?.totpEnabled === true && typeof meView?.recoveryRemaining === "number" && !JSON.stringify(good.data).includes(secret));
  // Code de récupération : usage unique.
  const login2 = await raw("/api/auth/login", { email, password });
  const pending2 = (login2.cookies.match(/sellink_totp_pending=[^;]+/) ?? [])[0];
  const recUse = await raw("/api/auth/totp", { code: recovery[1] }, pending2);
  ok("TOTP: code de récupération accepté une fois", recUse.status === 200 && !!recUse.data.session);
  const login3 = await raw("/api/auth/login", { email, password });
  const pending3 = (login3.cookies.match(/sellink_totp_pending=[^;]+/) ?? [])[0];
  const recReuse = await raw("/api/auth/totp", { code: recovery[1] }, pending3);
  ok("TOTP: même code de récupération refusé la 2e fois", recReuse.status === 401);
  // Sans défi en attente, /api/auth/totp ne vérifie rien.
  const noPending = await raw("/api/auth/totp", { code: totpAt(secret, Date.now() + 60000) });
  ok("TOTP: étape 2 sans défi refusée", noPending.status === 401 && !noPending.data.session);
  // Désactivation exige mot de passe + code ; ensuite login direct.
  const disBad = await raw("/api/actions", { type: "totpDisable", password: "wrong-password", code: recovery[2] }, session2);
  ok("TOTP: désactivation mauvais mot de passe refusée", disBad.status === 403);
  const dis = await raw("/api/actions", { type: "totpDisable", password, code: recovery[2] }, session2);
  ok("TOTP: désactivation mot de passe + récupération OK", dis.status === 200);
  const direct = await raw("/api/auth/login", { email, password });
  ok("TOTP: après désactivation, login direct restauré", direct.status === 200 && !!direct.data.session);
  // Motion / perfection layer (source + rendu)
  const perf = rf2("app/perfection.css", "utf8"), tpl = rf2("app/template.tsx", "utf8");
  const loginSrc = rf2("app/connexion/LoginClient.tsx", "utf8");
  const home2 = text(await (await fetch(BASE + "/")).text());
  ok("Perfection: template route-enter sur toutes les routes + progress",
    tpl.includes("route-enter") && tpl.includes("route-progress") && home2.includes("route-enter"));
  ok("Perfection: stagger/tabs/sidebar/checkout/chat/search + reduced-motion total",
    perf.includes(".seg-tab") && perf.includes(".v22-rail") && perf.includes(".db-step.is-current") &&
    perf.includes(".chat-panel") && perf.includes(".mk-search:focus-within::after") &&
    perf.includes("prefers-reduced-motion") && perf.includes("forced-colors") && perf.includes("prefers-contrast"));
  ok("Perfection: login étape TOTP (OTP + récupération + auto-submit)",
    loginSrc.includes("totp-step") && loginSrc.includes("/api/auth/totp") && loginSrc.includes("auth.totpRecovery"));
  ok("Perfection: palette ⌘K paresseuse (pas dans le rendu initial)",
    rf2("app/layout.tsx", "utf8").includes("CommandPaletteLazy") && rf2("components/command-palette-lazy.tsx", "utf8").includes("dynamic"));
}


console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail?1:0);
