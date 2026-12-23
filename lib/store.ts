"use client";
export type Role = "company" | "rep";
export interface User { id:string; name:string; email:string; password:string; role:Role; city:string; sector:string; bio:string; skills:string; languages:string; experience:string; demo?:boolean }
export interface Mission { id:string; companyId:string; companyName:string; title:string; sector:string; city:string; description:string; commission:string; contract:string; createdAt:string; demo?:boolean }
export interface Application { id:string; missionId:string; repId:string; repName:string; message:string; status:"en attente"|"acceptée"|"refusée" }
export interface Msg { id:string; fromId:string; toId:string; text:string; at:string }
export interface DB { users:User[]; missions:Mission[]; applications:Application[]; messages:Msg[]; saved:string[]; session:string|null }
const KEY="sellink-db-v1";
export const seed: DB = {
 session:null, saved:[], applications:[], messages:[],
 users:[
  {id:"demo-co1",name:"Entreprise démo — Cosmétiques",email:"demo-entreprise@sellink.local",password:"demo1234",role:"company",city:"Casablanca",sector:"Cosmétiques",bio:"Profil de démonstration. Remplacez-le par votre vraie entreprise après inscription.",skills:"",languages:"Français, Darija",experience:"",demo:true},
  {id:"demo-co2",name:"Entreprise démo — Agroalimentaire",email:"demo-agro@sellink.local",password:"demo1234",role:"company",city:"Agadir",sector:"Agroalimentaire",bio:"Profil de démonstration.",skills:"",languages:"Français, Arabe",experience:"",demo:true},
  {id:"demo-rep1",name:"Commercial démo — Casablanca",email:"demo-commercial@sellink.local",password:"demo1234",role:"rep",city:"Casablanca",sector:"Cosmétiques",bio:"Profil de démonstration : prospection terrain et vente en boutique.",skills:"Prospection, négociation, suivi client",languages:"Darija, Français",experience:"3 ans",demo:true},
  {id:"demo-rep2",name:"Commerciale démo — Rabat",email:"demo-commerciale@sellink.local",password:"demo1234",role:"rep",city:"Rabat",sector:"Services B2B",bio:"Profil de démonstration : vente B2B par téléphone et rendez-vous.",skills:"Télévente, CRM, rendez-vous",languages:"Français, Anglais, Darija",experience:"5 ans",demo:true},
 ],
 missions:[
  {id:"demo-m1",companyId:"demo-co1",companyName:"Entreprise démo — Cosmétiques",title:"Mission démo : vendre une crème aux boutiques",sector:"Cosmétiques",city:"Casablanca",description:"Exemple de mission. L'entreprise paie seulement après une vente confirmée : 10% du montant, dont 7% pour le commercial et 3% pour Sellink.",commission:"10% après vente confirmée",contract:"Indépendant",createdAt:"2026-12-23",demo:true},
  {id:"demo-m2",companyId:"demo-co2",companyName:"Entreprise démo — Agroalimentaire",title:"Mission démo : ouvrir des points de vente",sector:"Agroalimentaire",city:"Agadir",description:"Exemple de mission terrain auprès des épiceries et supérettes.",commission:"10% après vente confirmée",contract:"Indépendant",createdAt:"2026-12-23",demo:true},
 ]};
export function load(): DB { try{ const r=localStorage.getItem(KEY); if(r) return JSON.parse(r) as DB; }catch{} return structuredClone(seed); }
export function save(db:DB){ localStorage.setItem(KEY,JSON.stringify(db)); window.dispatchEvent(new Event("sellink-db")); }
export function uid(){ return Math.random().toString(36).slice(2,10); }
