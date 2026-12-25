// ARCANE DUEL V2 — serveur + interface dans un seul fichier
// Dépendances Render : express et socket.io
// Commande de démarrage : node server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

const CARDS = {
  ember_drake:{id:"ember_drake",name:"Drake des braises",kind:"monster",element:"Feu",level:4,atk:1700,def:1100,art:"🐉",rarity:"Commun",desc:"Un dragon né dans les volcans oubliés."},
  granite_guard:{id:"granite_guard",name:"Gardien de granit",kind:"monster",element:"Terre",level:4,atk:1400,def:1900,art:"🗿",rarity:"Commun",desc:"Sa carapace résiste aux assauts les plus violents."},
  moon_witch:{id:"moon_witch",name:"Sorcière lunaire",kind:"monster",element:"Lune",level:4,atk:1500,def:1300,art:"🌙",rarity:"Rare",effect:"draw",desc:"À son invocation : piochez une carte."},
  storm_griffin:{id:"storm_griffin",name:"Griffon-tempête",kind:"monster",element:"Air",level:5,atk:2100,def:1500,art:"🦅",rarity:"Rare",desc:"Il fend les nuages comme une lame."},
  tide_serpent:{id:"tide_serpent",name:"Serpent des marées",kind:"monster",element:"Eau",level:4,atk:1600,def:1600,art:"🐍",rarity:"Commun",desc:"Un esprit des profondeurs."},
  forest_fairy:{id:"forest_fairy",name:"Fée sylvestre",kind:"monster",element:"Nature",level:3,atk:1000,def:1200,art:"🧚",rarity:"Commun",desc:"La forêt lui confie ses secrets."},
  iron_colossus:{id:"iron_colossus",name:"Colosse de fer",kind:"monster",element:"Métal",level:6,atk:2300,def:2000,art:"🤖",rarity:"Épique",desc:"Une forteresse animée par une âme mécanique."},
  solar_phoenix:{id:"solar_phoenix",name:"Phénix solaire",kind:"monster",element:"Feu",level:7,atk:2500,def:2100,art:"🔥",rarity:"Légendaire",desc:"La légende renaît de ses propres cendres."},
  shadow_assassin:{id:"shadow_assassin",name:"Assassin de l'ombre",kind:"monster",element:"Ombre",level:4,atk:1800,def:900,art:"🥷",rarity:"Rare",desc:"Il frappe avant même d'être aperçu."},
  crystal_titan:{id:"crystal_titan",name:"Titan de cristal",kind:"monster",element:"Lumière",level:7,atk:2400,def:2400,art:"💎",rarity:"Légendaire",desc:"Un géant façonné dans la lumière."},
  frost_wolf:{id:"frost_wolf",name:"Loup du givre",kind:"monster",element:"Glace",level:4,atk:1650,def:1250,art:"🐺",rarity:"Rare",desc:"Son hurlement glace le champ de bataille."},
  abyss_knight:{id:"abyss_knight",name:"Chevalier abyssal",kind:"monster",element:"Ombre",level:5,atk:2050,def:1700,art:"⚔️",rarity:"Rare",desc:"Un chevalier revenu des abysses."},
  healing_rune:{id:"healing_rune",name:"Rune de guérison",kind:"spell",art:"💚",rarity:"Commun",desc:"Récupérez 700 points de vie.",effect:"heal"},
  lightning:{id:"lightning",name:"Éclair céleste",kind:"spell",art:"⚡",rarity:"Rare",desc:"Inflige 600 dégâts à l'adversaire.",effect:"damage"},
  arcane_knowledge:{id:"arcane_knowledge",name:"Savoir interdit",kind:"spell",art:"📜",rarity:"Rare",desc:"Piochez deux cartes.",effect:"draw2"},
  power_surge:{id:"power_surge",name:"Surpuissance",kind:"spell",art:"✨",rarity:"Commun",desc:"Votre monstre en attaque gagne 600 ATK ce tour.",effect:"boost"},
  frost_barrier:{id:"frost_barrier",name:"Barrière de givre",kind:"spell",art:"❄️",rarity:"Rare",desc:"Réduit de 700 les prochains dégâts directs reçus.",effect:"barrier"},
  mirror_trap:{id:"mirror_trap",name:"Miroir spectral",kind:"trap",art:"🪞",rarity:"Rare",desc:"Annule la prochaine attaque qui vous cible.",effect:"trap"},
  dragon_seal:{id:"dragon_seal",name:"Sceau du dragon",kind:"trap",art:"🔒",rarity:"Épique",desc:"Annule la prochaine attaque qui vous cible.",effect:"trap"},
  thorn_trap:{id:"thorn_trap",name:"Piège des ronces",kind:"trap",art:"🌿",rarity:"Rare",desc:"Annule la prochaine attaque et inflige 300 dégâts à l'attaquant.",effect:"thorn"}
};
const DECKS = {
  flame:{name:"Légion des flammes",icon:"🔥",desc:"Une stratégie agressive, rapide et explosive.",cards:["ember_drake","ember_drake","ember_drake","solar_phoenix","solar_phoenix","shadow_assassin","shadow_assassin","storm_griffin","storm_griffin","moon_witch","moon_witch","forest_fairy","healing_rune","healing_rune","lightning","lightning","power_surge","power_surge","arcane_knowledge","mirror_trap","dragon_seal","tide_serpent","tide_serpent","iron_colossus","granite_guard","granite_guard","crystal_titan","crystal_titan","frost_wolf","thorn_trap"]},
  guardian:{name:"Ordre des gardiens",icon:"🛡️",desc:"Une défense robuste et un contrôle du terrain.",cards:["granite_guard","granite_guard","granite_guard","crystal_titan","crystal_titan","iron_colossus","iron_colossus","tide_serpent","tide_serpent","tide_serpent","moon_witch","moon_witch","forest_fairy","forest_fairy","ember_drake","storm_griffin","storm_griffin","healing_rune","healing_rune","healing_rune","arcane_knowledge","arcane_knowledge","mirror_trap","mirror_trap","dragon_seal","thorn_trap","lightning","power_surge","frost_wolf","abyss_knight"]},
  arcane:{name:"Cercle des arcanes",icon:"🔮",desc:"Sorts, pioche et combinaisons magiques.",cards:["moon_witch","moon_witch","moon_witch","forest_fairy","forest_fairy","shadow_assassin","shadow_assassin","solar_phoenix","solar_phoenix","crystal_titan","crystal_titan","storm_griffin","storm_griffin","ember_drake","ember_drake","tide_serpent","tide_serpent","healing_rune","healing_rune","healing_rune","lightning","lightning","lightning","arcane_knowledge","arcane_knowledge","arcane_knowledge","power_surge","power_surge","mirror_trap","thorn_trap"]},
  frost:{name:"Covenant du givre",icon:"❄️",desc:"Un style tactique, pièges et contrôle.",cards:["frost_wolf","frost_wolf","frost_wolf","abyss_knight","abyss_knight","granite_guard","granite_guard","tide_serpent","tide_serpent","moon_witch","moon_witch","crystal_titan","iron_colossus","storm_griffin","shadow_assassin","shadow_assassin","forest_fairy","forest_fairy","healing_rune","healing_rune","lightning","arcane_knowledge","arcane_knowledge","frost_barrier","frost_barrier","mirror_trap","dragon_seal","thorn_trap","power_surge","ember_drake"]}
};
const rooms=new Map(), socketRoom=new Map();
const copyCard=id=>({...CARDS[id]});
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function newPlayer(socketId,name,deck){return {socketId,name,deckKey:deck,deck:shuffle(DECKS[deck].cards),hand:[],field:[],grave:[],lp:8000,normalUsed:false,trap:null,barrier:0};}
function say(r,s){r.log.push(s);if(r.log.length>35)r.log.shift();}
function stateFor(r,sid){
 const me=r.players.find(p=>p.socketId===sid),op=r.players.find(p=>p!==me);if(!me)return null;
 const pub=(p,isMe)=>({name:p.name,deckName:DECKS[p.deckKey].name,lp:p.lp,handCount:p.hand.length,hand:isMe?p.hand.map(copyCard):[],field:p.field.map(x=>({...copyCard(x.id),position:x.position,boost:x.boost||0,attacked:!!x.attacked})),graveCount:p.grave.length,trap:!!p.trap,barrier:p.barrier});
 return {code:r.code,status:r.status,turn:r.turn,turnName:r.players[r.turn]?.name,phase:r.phase,isMyTurn:r.players[r.turn]?.socketId===sid,me:pub(me,true),op:pub(op,false),log:r.log.slice(-15),winner:r.winner,round:r.round};
}
function broadcast(r){
  // Ne pas envoyer un etat de duel tant que le salon ne contient pas 2 joueurs.
  // stateFor attend un adversaire et plantait lors de la creation du salon.
  if (!r || r.players.length < 2) return;
  r.players.forEach(p => io.to(p.socketId).emit("state", stateFor(r, p.socketId)));
}
function finishCheck(r){
 const loser=r.players.find(p=>p.lp<=0);
 if(loser){r.winner=r.players.find(p=>p!==loser).name;r.status="finished";say(r,`🏆 ${r.winner} remporte le duel !`);}
}
function begin(r){
 r.players.forEach(p=>{p.deck=shuffle(DECKS[p.deckKey].cards);p.hand=[];p.field=[];p.grave=[];p.lp=8000;p.normalUsed=false;p.trap=null;p.barrier=0;for(let i=0;i<5;i++)p.hand.push(p.deck.pop());});
 r.turn=0;r.phase="draw";r.round=1;r.status="playing";say(r,"⚔️ Le duel commence ! 5 cartes en main pour chaque joueur.");broadcast(r);
}
function getTurn(r,sid){if(r.status!=="playing")throw Error("Le duel n'est pas en cours.");const p=r.players[r.turn];if(p.socketId!==sid)throw Error("Attendez votre tour.");return p;}
function handCard(p,index){if(!Number.isInteger(index)||index<0||index>=p.hand.length)throw Error("Carte introuvable.");return p.hand[index];}
function damage(p,n){let d=n;if(p.barrier){const blocked=Math.min(d,p.barrier);p.barrier-=blocked;d-=blocked;}p.lp-=d;return d;}
function resolveSpell(r,p,id){
 const c=CARDS[id],e=r.players.find(x=>x!==p);
 switch(c.effect){
  case"heal":p.lp=Math.min(8000,p.lp+700);say(r,`${p.name} active ${c.name} : +700 PV.`);break;
  case"damage":damage(e,600);say(r,`${p.name} déclenche ${c.name} : 600 dégâts.`);break;
  case"draw2":for(let i=0;i<2&&p.deck.length;i++)p.hand.push(p.deck.pop());say(r,`${p.name} pioche jusqu'à 2 cartes.`);break;
  case"boost":{const m=p.field.find(x=>x.position==="attack");if(!m)throw Error("Il faut un monstre en position d'attaque.");m.boost=(m.boost||0)+600;say(r,`${CARDS[m.id].name} gagne 600 ATK ce tour.`);break;}
  case"barrier":p.barrier+=700;say(r,`${p.name} active une barrière de 700 points.`);break;
 }
}
io.on("connection",s=>{
 s.emit("hello",{decks:Object.entries(DECKS).map(([id,d])=>({id,name:d.name,icon:d.icon,desc:d.desc})),cards:Object.values(CARDS)});
 s.on("createRoom",(d,cb=()=>{})=>{
  const name=String(d.name||"Duelliste").trim().slice(0,18)||"Duelliste",deck=d.deck;
  if(!DECKS[deck])return cb({error:"Deck inconnu."});
  let code;do{code=crypto.randomBytes(3).toString("hex").toUpperCase();}while(rooms.has(code));
  const r={code,players:[newPlayer(s.id,name,deck)],status:"waiting",turn:0,phase:"draw",round:0,log:["Salon créé. En attente de ton adversaire."],winner:null};
  rooms.set(code,r);socketRoom.set(s.id,code);s.join(code);cb({code});broadcast(r);
 });
 s.on("joinRoom",(d,cb=()=>{})=>{
  const code=String(d.code||"").trim().toUpperCase(),r=rooms.get(code),name=String(d.name||"Duelliste").trim().slice(0,18)||"Duelliste";
  if(!r)return cb({error:"Salon introuvable."});if(r.players.length!==1||r.status!=="waiting")return cb({error:"Salon complet ou déjà lancé."});if(!DECKS[d.deck])return cb({error:"Deck inconnu."});
  r.players.push(newPlayer(s.id,name,d.deck));socketRoom.set(s.id,code);s.join(code);say(r,`${name} rejoint le duel.`);cb({ok:true});begin(r);
 });
 s.on("action",(d,cb=()=>{})=>{
  try{
   const r=rooms.get(socketRoom.get(s.id));if(!r)throw Error("Salon introuvable.");
   const p=getTurn(r,s.id),e=r.players.find(x=>x!==p),i=Number(d.index);
   switch(d.type){
    case"draw":
     if(r.phase!=="draw")throw Error("Vous avez déjà pioché ce tour.");
     if(!p.deck.length)throw Error("Votre deck est vide.");
     p.hand.push(p.deck.pop());r.phase="main";say(r,`${p.name} pioche une carte.`);break;
    case"summon":{
     if(r.phase!=="main")throw Error("Piochez d'abord.");
     if(p.normalUsed)throw Error("Une seule invocation normale par tour.");
     const id=handCard(p,i),c=CARDS[id];if(c.kind!=="monster")throw Error("Choisissez un monstre.");
     if(p.field.length>=3)throw Error("Votre terrain est plein.");
     if(c.level>=5){if(!p.field.length)throw Error("Un monstre de niveau 5+ demande un sacrifice.");const t=p.field.splice(Number(d.tribute),1)[0];if(!t)throw Error("Choisissez un monstre à sacrifier.");p.grave.push(t.id);say(r,`${p.name} sacrifie ${CARDS[t.id].name}.`);}
     p.hand.splice(i,1);p.field.push({id,position:d.position==="defense"?"defense":"attack",boost:0,attacked:false});p.normalUsed=true;say(r,`${p.name} invoque ${c.art} ${c.name} !`);
     if(c.effect==="draw"&&p.deck.length){p.hand.push(p.deck.pop());say(r,`${c.name} : pioche bonus !`);}break;
    }
    case"spell":{
     if(r.phase!=="main")throw Error("Piochez d'abord.");const id=handCard(p,i);if(CARDS[id].kind!=="spell")throw Error("Cette carte n'est pas un sort.");
     p.hand.splice(i,1);p.grave.push(id);resolveSpell(r,p,id);break;
    }
    case"trap":{
     if(r.phase!=="main")throw Error("Piochez d'abord.");const id=handCard(p,i);if(CARDS[id].kind!=="trap")throw Error("Cette carte n'est pas un piège.");
     if(p.trap)throw Error("Un piège est déjà posé.");p.hand.splice(i,1);p.trap=id;say(r,`${p.name} pose un piège face cachée.`);break;
    }
    case"attack":{
     if(r.phase!=="main")throw Error("Piochez d'abord.");const m=p.field[i];if(!m||m.position!=="attack"||m.attacked)throw Error("Ce monstre ne peut pas attaquer.");
     m.attacked=true;
     if(e.trap){const trap=e.trap;e.trap=null;say(r,`🪤 ${CARDS[trap].name} annule l'attaque !`);if(CARDS[trap].effect==="thorn"){damage(p,300);say(r,"Les ronces infligent 300 dégâts à l'attaquant.");}}
     else if(d.target===-1||d.target===undefined){
      if(e.field.length)throw Error("Choisissez un monstre adverse à attaquer.");const n=CARDS[m.id].atk+(m.boost||0),dealt=damage(e,n);say(r,`${CARDS[m.id].name} inflige ${dealt} dégâts directs !`);
     }else{
      const j=Number(d.target),t=e.field[j];if(!t)throw Error("Cible invalide.");
      const atk=CARDS[m.id].atk+(m.boost||0),other=CARDS[t.id].atk+(t.boost||0);
      if(t.position==="defense"){const def=CARDS[t.id].def;if(atk>def){e.field.splice(j,1);e.grave.push(t.id);say(r,`${CARDS[t.id].name} est détruit en défense.`);}else if(atk<def){const n=damage(p,def-atk);say(r,`${p.name} perd ${n} PV face à la défense adverse.`);}else say(r,"Égalité : aucun dégât.");}
      else if(atk>other){e.field.splice(j,1);e.grave.push(t.id);const n=damage(e,atk-other);say(r,`${CARDS[t.id].name} est détruit ! ${n} dégâts.`);}
      else if(atk<other){p.field.splice(i,1);p.grave.push(m.id);const n=damage(p,other-atk);say(r,`${CARDS[m.id].name} est détruit ! ${n} dégâts pour vous.`);}
      else{p.field.splice(i,1);e.field.splice(j,1);p.grave.push(m.id);e.grave.push(t.id);say(r,"💥 Les deux monstres sont détruits !");}
     }break;
    }
    case"end":{
     p.field.forEach(m=>{m.attacked=false;m.boost=0;});p.normalUsed=false;
     r.turn=1-r.turn;r.phase="draw";r.round++;say(r,`Fin du tour. À ${r.players[r.turn].name} de jouer.`);break;
    }
    default:throw Error("Action inconnue.");
   }
   finishCheck(r);broadcast(r);cb({ok:true});
  }catch(err){cb({error:err.message});}
 });
 s.on("disconnect",()=>{
  const code=socketRoom.get(s.id);socketRoom.delete(s.id);const r=rooms.get(code);if(!r)return;
  const gone=r.players.find(p=>p.socketId===s.id);
  if(r.status==="playing"&&gone){r.winner=r.players.find(p=>p!==gone)?.name||null;r.status="finished";say(r,`${gone.name} a quitté la partie. Le duel est terminé.`);broadcast(r);}
  else{r.players.forEach(p=>{socketRoom.delete(p.socketId);io.to(p.socketId).emit("roomClosed");});rooms.delete(code);}
 });
});

const HTML = String.raw`<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta name="theme-color" content="#090b18"><title>Arcane Duel V2</title>
<style>
:root{--gold:#f4c66a;--violet:#a98bff;--ink:#090b18;--panel:#151a30;--line:#343c60;--muted:#a6abc8;--red:#ff647e;--green:#6be0ad}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 50% -20%,#3a2d68 0,#11162b 42%,#080a15 100%);color:#f5f4ff;font-family:system-ui,Segoe UI,sans-serif;min-height:100vh}button,input{font:inherit}button{cursor:pointer;border:0;border-radius:11px;padding:11px 14px;font-weight:800;color:#21162a;background:linear-gradient(135deg,#ffe39a,#d99b45);box-shadow:0 5px 18px #0005}button:disabled{opacity:.3;cursor:not-allowed}.alt{background:#272e4c;color:#eee;border:1px solid #4a5478;box-shadow:none}.danger{background:linear-gradient(135deg,#ff8191,#c53f65);color:white}.shell{max-width:1120px;margin:auto;padding:14px}.top{text-align:center;padding:16px 0 12px}.crest{font-size:42px;filter:drop-shadow(0 0 18px #d7a8ff)}h1{font-family:Georgia,serif;letter-spacing:5px;color:var(--gold);margin:0;font-size:clamp(26px,6vw,42px);text-shadow:0 0 20px #e6b75a55}.sub{color:var(--muted);font-size:12px;letter-spacing:2px}.panel{background:linear-gradient(145deg,#1a2039ed,#101629f2);border:1px solid var(--line);border-radius:18px;padding:16px;margin:12px 0;box-shadow:0 14px 40px #0006}.hidden{display:none!important}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.deck{padding:14px;border:1px solid #414b70;border-radius:14px;background:linear-gradient(145deg,#242b4b,#12182c);cursor:pointer}.deck.sel{border:2px solid var(--gold);box-shadow:0 0 18px #edc36c33}.deck .ico{font-size:27px}.deck b{display:block;color:var(--gold);margin:5px 0}.deck small,.hint{color:var(--muted)}input{background:#0b1021;color:white;border:1px solid #424d72;border-radius:10px;padding:12px;width:100%;margin:6px 0 12px}label{font-size:12px;color:var(--muted)}.row{display:flex;gap:9px;flex-wrap:wrap}.row>*{flex:1;min-width:140px}.room{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.code{font-size:27px;letter-spacing:5px;color:var(--gold);font-weight:950}.arena{display:grid;grid-template-columns:1fr 1fr;gap:10px}.player{padding:12px;border:1px solid #3d4768;background:#11182d;border-radius:15px;min-width:0}.player.active{border-color:var(--gold);box-shadow:0 0 20px #e7bd6030}.phead{display:flex;justify-content:space-between;align-items:center;gap:8px}.life{font-weight:950;font-size:22px;color:var(--green);font-variant-numeric:tabular-nums}.meta{font-size:11px;color:var(--muted);margin-top:4px}.field{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px;min-height:105px}.slot{min-height:100px;border:1px dashed #414b70;border-radius:10px;display:flex;align-items:center;justify-content:center;text-align:center;padding:4px;color:#59617f;font-size:10px}.slot.filled{border-style:solid;background:radial-gradient(circle at 50% 10%,#555080,#252c4a 65%,#131a30);cursor:pointer;color:white;box-shadow:inset 0 0 18px #0005}.slot .art{font-size:28px;filter:drop-shadow(0 4px 5px #0008)}.slot b{display:block;font-size:10px}.stat{color:var(--gold);font-weight:900;font-size:10px}.hand{display:flex;gap:9px;overflow-x:auto;padding:10px 4px 15px;scrollbar-color:#555 #101629}.card{position:relative;flex:0 0 124px;height:178px;border-radius:12px;padding:8px;text-align:center;cursor:pointer;border:1px solid #8b78a8;background:linear-gradient(155deg,#44436d 0,#252a4b 42%,#11172b 100%);box-shadow:0 6px 12px #0008;overflow:hidden;transition:.16s}.card:before{content:"";position:absolute;inset:4px;border:1px solid #ffffff22;border-radius:8px;pointer-events:none}.card.sel{transform:translateY(-7px);outline:3px solid var(--gold);box-shadow:0 0 20px #e9bd67aa}.card.spell{background:linear-gradient(155deg,#34756f,#1d3e4c 55%,#10182b)}.card.trap{background:linear-gradient(155deg,#804768,#462d5c 55%,#10182b)}.card .art{font-size:42px;height:65px;display:grid;place-items:center;filter:drop-shadow(0 5px 7px #0009)}.card .level{font-size:10px;color:#ffe5a4;letter-spacing:2px}.card b{display:block;font-family:Georgia,serif;font-size:12px;line-height:1.15;min-height:28px;margin:4px 0}.card .type{font-size:9px;color:#d3d5ec}.card .stats{font-size:10px;color:var(--gold);font-weight:900;margin:5px 0}.card .desc{font-size:9px;color:#d1d2e6;line-height:1.2}.card .rarity{position:absolute;bottom:7px;left:0;right:0;font-size:8px;color:#e9cf91;letter-spacing:1px}.actions{display:flex;flex-wrap:wrap;gap:7px}.actions button{flex:1;min-width:110px}.log{height:132px;overflow:auto;background:#090e1c;border:1px solid #252d49;border-radius:10px;padding:10px;font-size:12px;color:#cbd0e8}.log div{padding:4px;border-bottom:1px solid #ffffff0c}.status{color:var(--gold);font-weight:900}.notice{padding:10px;background:#392e4b;border:1px solid #665078;color:#ffe3a5;border-radius:10px;margin:8px 0}.tag{display:inline-block;border:1px solid #526087;color:#c7c9e7;border-radius:99px;padding:3px 8px;font-size:10px}.overlay{position:fixed;inset:0;background:#050711d9;display:grid;place-items:center;padding:20px;z-index:5}.modal{width:min(440px,100%);background:#1a2039;border:1px solid #6d5d83;border-radius:18px;padding:20px;box-shadow:0 20px 60px #000}.modal h2{color:var(--gold);margin-top:0}.modal button{margin:4px}.footer{text-align:center;color:#69708e;font-size:10px;padding:20px}
@media(max-width:620px){.shell{padding:8px}.panel{padding:11px}.arena{gap:6px}.player{padding:8px}.field{gap:4px}.slot{min-height:84px}.life{font-size:17px}.card{flex-basis:112px;height:170px}.top{padding-top:8px}.crest{font-size:34px}}
</style></head><body><main class="shell">
<header class="top"><div class="crest">✦ ⚔ ✦</div><h1>ARCANE DUEL</h1><div class="sub">CHRONIQUES DES ROYAUMES OUBLIÉS · ÉDITION II</div></header>
<section id="lobby" class="panel"><h2>Entrer dans l'arène</h2><div class="row"><div><label>Ton nom de duelliste</label><input id="name" maxlength="18" value="Duelliste"></div></div><h3>Choisis ton deck prêt à jouer</h3><div id="decks" class="grid"></div><div class="row" style="margin-top:15px"><button id="create">✦ Créer un salon privé</button><div><label>Code reçu de ton ami</label><input id="joinCode" maxlength="6" placeholder="ABC123"><button id="join" class="alt" style="width:100%">Rejoindre le duel</button></div></div><div id="msg" class="notice hidden"></div><p class="hint">Partie privée pour 2 joueurs. Le créateur partage le code à son ami.</p></section>
<section id="waiting" class="panel hidden"><div class="room"><div><h2>Salon privé</h2><span class="hint">En attente du deuxième joueur…</span></div><div class="code" id="codeShow">------</div><button id="copy" class="alt">Copier le code</button></div></section>
<section id="game" class="hidden"><div class="panel room"><div><div id="turn" class="status">À ton tour</div><div id="phase" class="hint">Phase de pioche</div></div><div><span class="tag">SALON <b id="roomTag"></b></span><span class="tag">MANCHE <b id="round">1</b></span></div></div>
<div class="arena"><div id="opPanel" class="player"><div class="phead"><b id="opName">Adversaire</b><span id="opLP" class="life">8000</span></div><div class="meta"><span id="opDeck"></span> · Main <b id="opHand">5</b> · Cimetière <b id="opGrave">0</b></div><div class="meta" id="opStatus"></div><div class="field" id="opField"></div></div>
<div id="myPanel" class="player"><div class="phead"><b id="myName">Moi</b><span id="myLP" class="life">8000</span></div><div class="meta"><span id="myDeck"></span> · Main <b id="myHandCount">5</b> · Cimetière <b id="myGrave">0</b></div><div class="meta" id="myStatus"></div><div class="field" id="myField"></div></div></div>
<div class="panel"><div class="room"><h3>Ta main</h3><span class="hint">Touche une carte pour la sélectionner</span></div><div id="hand" class="hand"></div><div class="actions"><button id="draw">Piocher une carte</button><button id="summon">Invoquer ATK</button><button id="defend" class="alt">Invoquer DEF</button><button id="spell" class="alt">Activer sort</button><button id="trap" class="alt">Poser piège</button></div><div class="actions" style="margin-top:8px"><button id="attack" class="danger">⚔ Attaquer</button><button id="end" class="alt">Terminer le tour →</button></div><div id="hint" class="notice">Sélectionne une carte dans ta main. Pour attaquer, sélectionne un monstre sur ton terrain.</div></div>
<div class="panel"><h3>Chronique du duel</h3><div id="log" class="log"></div></div></section>
<section id="finished" class="panel hidden" style="text-align:center"><div style="font-size:55px">🏆</div><h2 id="winner" style="color:var(--gold)">Victoire !</h2><p>Le duel est terminé.</p><button onclick="location.reload()">Retour au lobby</button></section>
<div id="targetModal" class="overlay hidden"><div class="modal"><h2>Choisir une cible</h2><p class="hint">Quel monstre adverse veux-tu attaquer ?</p><div id="targets"></div><button id="direct" class="danger">Attaque directe (si terrain vide)</button><button id="cancelTarget" class="alt">Annuler</button></div></div>
<div id="tributeModal" class="overlay hidden"><div class="modal"><h2>Sacrifice requis</h2><p class="hint">Ce monstre puissant nécessite un sacrifice. Choisis ton monstre.</p><div id="tributes"></div><button id="cancelTribute" class="alt">Annuler</button></div></div>
<footer class="footer">ARCANE DUEL V2 · Cartes et univers originaux · Duel en temps réel</footer></main>
<script src="/socket.io/socket.io.js"></script><script>
const socket=io();const $=id=>document.getElementById(id);let deck="flame",deckList=[],state=null,selected=-1,monster=-1,pendingSummon=null;
function say(t){$("msg").textContent=t;$("msg").classList.remove("hidden")}
function action(type,data={}){socket.emit("action",{type,...data},r=>{if(r&&r.error)$("hint").textContent="⚠ "+r.error;else $("hint").textContent="Action effectuée."})}
socket.on("hello",d=>{deckList=d.decks;drawDecks()});
socket.on("roomClosed",()=>{alert("Le salon a été fermé.");location.reload()});
socket.on("state",s=>{state=s;render()});
function drawDecks(){$("decks").innerHTML="";deckList.forEach(d=>{let x=document.createElement("div");x.className="deck"+(d.id===deck?" sel":"");x.innerHTML=\`<div class="ico">\${d.icon}</div><b>\${d.name}</b><small>\${d.desc}</small><div style="margin-top:8px"><span class="tag">30 cartes</span> <span class="tag">Prêt à jouer</span></div>\`;x.onclick=()=>{deck=d.id;drawDecks()};$("decks").appendChild(x)})}
$("create").onclick=()=>socket.emit("createRoom",{name:$("name").value,deck},r=>{if(r.error)return say(r.error);$("lobby").classList.add("hidden");$("waiting").classList.remove("hidden");$("codeShow").textContent=r.code});
$("join").onclick=()=>socket.emit("joinRoom",{name:$("name").value,deck,code:$("joinCode").value},r=>{if(r.error)say(r.error);else{$("lobby").classList.add("hidden");$("waiting").classList.add("hidden")}});
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("codeShow").textContent);say("Code copié !")}catch(e){say("Code : "+$("codeShow").textContent)}};
function cardHTML(c,i){let cls=c.kind==="spell"?"spell":c.kind==="trap"?"trap":"";return \`<div class="card \${cls} \${selected===i?"sel":""}" data-i="\${i}"><div class="level">\${c.kind==="monster"?"✦".repeat(Math.min(c.level,7)):"ARCANE"}</div><div class="art">\${c.art}</div><b>\${c.name}</b><div class="type">\${c.kind==="monster"?"MONSTRE · "+c.element:c.kind==="spell"?"SORT":"PIÈGE"}</div>\${c.kind==="monster"?\`<div class="stats">ATK \${c.atk} · DEF \${c.def}</div>\`:""}<div class="desc">\${c.desc}</div><div class="rarity">\${c.rarity}</div></div>\`}
function field(el,p,mine){el.innerHTML="";for(let i=0;i<3;i++){let c=p.field[i],x=document.createElement("div");x.className="slot"+(c?" filled":"");if(c){x.innerHTML=\`<div><div class="art">\${c.art}</div><b>\${c.name}</b><div class="stat">\${c.position==="defense"?"DÉF":"ATK"} \${c.position==="defense"?c.def:c.atk+c.boost}</div>\${c.attacked?'<small>Attaque utilisée</small>':""}</div>\`;if(mine)x.onclick=()=>{monster=i;selected=-1;render();$("hint").textContent=c.name+" sélectionné. Appuie sur Attaquer."}}else x.textContent="Emplacement libre";el.appendChild(x)}}
function render(){if(!state)return;$("waiting").classList.add("hidden");$("game").classList.remove("hidden");$("roomTag").textContent=state.code;$("round").textContent=state.round;$("turn").textContent=state.isMyTurn?"⚔ À TON TOUR":"Tour de "+state.turnName;$("phase").textContent=state.phase==="draw"?"Phase de pioche":"Phase principale";$("myPanel").classList.toggle("active",state.isMyTurn);$("opPanel").classList.toggle("active",!state.isMyTurn);
$("myName").textContent=state.me.name;$("opName").textContent=state.op.name;$("myLP").textContent=state.me.lp+" PV";$("opLP").textContent=state.op.lp+" PV";$("myDeck").textContent=state.me.deckName;$("opDeck").textContent=state.op.deckName;$("myHandCount").textContent=state.me.handCount;$("opHand").textContent=state.op.handCount;$("myGrave").textContent=state.me.graveCount;$("opGrave").textContent=state.op.graveCount;$("myStatus").textContent=(state.me.trap?"🪤 Piège posé · ":"")+(state.me.barrier?"❄ Barrière "+state.me.barrier:"");$("opStatus").textContent=(state.op.trap?"🪤 Piège posé · ":"")+(state.op.barrier?"❄ Barrière "+state.op.barrier:"");
field($("myField"),state.me,true);field($("opField"),state.op,false);$("hand").innerHTML=state.me.hand.map(cardHTML).join("");document.querySelectorAll("[data-i]").forEach(x=>x.onclick=()=>{selected=Number(x.dataset.i);monster=-1;render();$("hint").textContent=state.me.hand[selected].name+" sélectionnée."});
$("log").innerHTML=state.log.map(x=>\`<div>✧ \${x}</div>\`).join("");$("log").scrollTop=$("log").scrollHeight;
const turn=state.isMyTurn;["draw","summon","defend","spell","trap","attack","end"].forEach(id=>$(id).disabled=!turn);$("draw").disabled=!turn||state.phase!=="draw";
if(state.status==="finished"){$("game").classList.add("hidden");$("finished").classList.remove("hidden");$("winner").textContent=state.winner?state.winner+" remporte le duel !":"Duel terminé";}}
$("draw").onclick=()=>action("draw");
function summon(position){if(selected<0)return $("hint").textContent="Sélectionne un monstre dans ta main.";let c=state.me.hand[selected];if(c.kind!=="monster")return $("hint").textContent="Cette carte n'est pas un monstre.";if(c.level>=5){pendingSummon={index:selected,position};$("tributes").innerHTML="";state.me.field.forEach((m,i)=>{let b=document.createElement("button");b.textContent=m.name+" — choisir comme sacrifice";b.style.display="block";b.style.width="100%";b.onclick=()=>{$("tributeModal").classList.add("hidden");action("summon",{index:pendingSummon.index,position,tribute:i});selected=-1};$("tributes").appendChild(b)});$("tributeModal").classList.remove("hidden");return}action("summon",{index:selected,position});selected=-1}
$("summon").onclick=()=>summon("attack");$("defend").onclick=()=>summon("defense");$("cancelTribute").onclick=()=>$("tributeModal").classList.add("hidden");
$("spell").onclick=()=>{if(selected<0)return $("hint").textContent="Sélectionne un sort.";action("spell",{index:selected});selected=-1};
$("trap").onclick=()=>{if(selected<0)return $("hint").textContent="Sélectionne un piège.";action("trap",{index:selected});selected=-1};
$("attack").onclick=()=>{if(monster<0)return $("hint").textContent="Sélectionne un monstre sur ton terrain.";if(!state.op.field.length){action("attack",{index:monster,target:-1});return}let t=$("targets");t.innerHTML="";state.op.field.forEach((c,i)=>{let b=document.createElement("button");b.style.display="block";b.style.width="100%";b.textContent=c.name+" · "+(c.position==="defense"?"DEF "+c.def:"ATK "+c.atk);b.onclick=()=>{$("targetModal").classList.add("hidden");action("attack",{index:monster,target:i})};t.appendChild(b)});$("targetModal").classList.remove("hidden")};
$("direct").onclick=()=>{if(state.op.field.length)return $("hint").textContent="Le terrain adverse n'est pas vide."; $("targetModal").classList.add("hidden");action("attack",{index:monster,target:-1})};$("cancelTarget").onclick=()=>$("targetModal").classList.add("hidden");
$("end").onclick=()=>{selected=-1;monster=-1;action("end")};
</script></body></html>`;

app.get("/",(_,res)=>res.type("html").send(HTML));
app.get("/health",(_,res)=>res.json({ok:true,game:"Arcane Duel V2"}));
server.listen(PORT,()=>console.log("Arcane Duel V2 écoute sur le port "+PORT));
