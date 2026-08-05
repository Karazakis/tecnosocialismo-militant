"use client";

import { useState, type FormEvent } from "react";
import type { ProgressClass, Progression, ProgressQuest, TrainingModule } from "@/lib/types";

type JourneyDestination = "training" | "propaganda" | "quests" | "classes";

export function JourneyView({ progression, loading, onNavigate }:{ progression:Progression|null; loading:boolean; onNavigate:(view:JourneyDestination)=>void }) {
  if (loading || !progression) return <ProgressLoading/>;
  const { level, training, propaganda, unlocks, integrations } = progression;
  const nextUnlock = unlocks.find((item) => item.state === "next");
  return <>
    <ProgressHead eyebrow="IL TUO PERCORSO" title="Impara. Agisci. Costruisci capacità." description="Un solo livello generale sblocca nuove possibilità. Le classi crescono in parallelo: puoi specializzarti in una direzione o svilupparle tutte."/>
    <section className="progress-hero">
      <div className="level-core"><span>LV</span><strong>{level.current}</strong><small>{level.title}</small></div>
      <div className="level-copy"><p>PROGRESSIONE GENERALE</p><h2>{nextUnlock ? `Prossimo sblocco: ${nextUnlock.title}` : "Percorso completo, crescita continua."}</h2><span>{nextUnlock?.description ?? "Continua a formarti e contribuire: i punti alimentano le specializzazioni e la capacità di coordinamento."}</span><div className="level-progress"><i><b style={{width:`${level.progress}%`}}/></i><small>{level.nextThreshold === null ? "Livello massimo" : `${level.points} / ${level.nextThreshold} punti · ne mancano ${level.remaining}`}</small></div><div className="progress-actions"><button onClick={()=>onNavigate("training")}>Continua la formazione <b>→</b></button>{level.current>=1?<button className="secondary" onClick={()=>onNavigate("propaganda")}>Apri Propaganda</button>:null}</div></div>
      <aside><span>ACCESSO ATTUALE</span><b>{propaganda.label}</b><p>{propaganda.description}</p><div><i style={{width:`${propaganda.depth}%`}}/></div><small>PROFONDITÀ DI SCELTA · {propaganda.depth}%</small></aside>
    </section>
    <section className="journey-stats"><article><span>FORMAZIONE DI BASE</span><b>{training.coreCompleted}/{training.coreTotal}</b><i><em style={{width:`${training.coreCompleted/training.coreTotal*100}%`}}/></i><small>{training.coreCompleted===training.coreTotal?"Livello 1 completato":"Completa i fondamenti per sbloccare Propaganda"}</small></article><article><span>MODULI COMPLETATI</span><b>{training.completed}/{training.total}</b><small>Ogni modulo assegna punti generali e XP di classe</small></article><article><span>CLASSI ATTIVE</span><b>{progression.classes.filter(item=>item.xp>0).length}/{progression.classes.length}</b><small>Nessuna scelta è irreversibile: puoi avanzare in tutte</small></article><article><span>MISSIONI REALI</span><b>{progression.quests.filter(item=>item.state==="verified").length}</b><small>{level.current>=3?"Le missioni disponibili dipendono dal livello":"Prima missione al livello 3"}</small></article></section>
    <section className="unlock-section"><header><div><span>MAPPA DEGLI SBLOCCHI</span><h2>Ogni livello apre un nuovo spazio d’azione.</h2></div><p>La formazione viene prima dell’azione. La libertà di personalizzare e coordinare cresce insieme all’esperienza verificata.</p></header><div className="unlock-track">{unlocks.map(item=><article className={item.state} key={item.level}><i>{item.mark}</i><span>LV {item.level}</span><h3>{item.title}</h3><p>{item.description}</p><footer>{item.portals.join(" · ")}</footer></article>)}</div></section>
    <section className="integration-section"><header><span>ECOSISTEMA CONNESSO</span><h2>Il percorso continua negli altri portali.</h2></header><div>{integrations.map(item=><a href={item.url} key={item.id}><i>{item.mark}</i><span><b>{item.label}</b><small>{item.description}</small></span><strong>↗</strong></a>)}</div></section>
  </>;
}

export function TrainingView({ progression, loading, onComplete }:{ progression:Progression|null; loading:boolean; onComplete:(moduleId:string,answer:number)=>Promise<boolean> }) {
  const [open,setOpen]=useState<string|null>(null);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [busy,setBusy]=useState<string|null>(null);
  const [error,setError]=useState("");
  if (loading || !progression) return <ProgressLoading/>;
  const groups = [
    {id:"fondamenti",label:"Fondamenti",copy:"I quattro moduli che portano al livello 1 e sbloccano Propaganda."},
    {id:"organizzazione",label:"Organizzazione",copy:"Ascolto, facilitazione e capacità di costruire processi collettivi."},
    {id:"strumenti",label:"Strumenti",copy:"Fonti, sicurezza, documentazione e pratiche trasferibili."},
  ] as const;
  async function submit(event:FormEvent,module:TrainingModule){event.preventDefault();const answer=answers[module.id];if(answer===undefined){setError("Seleziona una risposta prima di completare il modulo.");return}setBusy(module.id);setError("");const ok=await onComplete(module.id,answer);setBusy(null);if(ok)setOpen(null)}
  return <>
    <ProgressHead eyebrow="FORMAZIONE POLITICA" title="Conoscere prima di agire." description="Percorsi brevi, verifiche concrete e collegamenti alle risorse dell’ecosistema. I primi quattro moduli costruiscono il livello 1."/>
    <section className="training-summary"><div><span>FONDAMENTI</span><strong>{progression.training.coreCompleted}/{progression.training.coreTotal}</strong><small>per sbloccare Propaganda</small></div><div><span>TOTALE</span><strong>{progression.training.completed}/{progression.training.total}</strong><small>moduli completati</small></div><div><span>PUNTI</span><strong>{progression.level.points}</strong><small>livello {progression.level.current}</small></div><aside><b>Metodo</b><p>Leggi i nuclei essenziali, consulta il portale collegato e supera una domanda di verifica. I punti vengono assegnati una sola volta.</p></aside></section>
    {groups.map(group=><section className="training-group" key={group.id}><header><div><span>{group.label.toUpperCase()}</span><h2>{group.label}</h2></div><p>{group.copy}</p></header><div>{progression.training.modules.filter(item=>item.track===group.id).map(module=>{
      const expanded=open===module.id;return <article className={`training-card ${module.status} ${expanded?"expanded":""}`} key={module.id}><button className="training-card-head" onClick={()=>module.status!=="locked"&&setOpen(expanded?null:module.id)} disabled={module.status==="locked"}><i>{module.status==="completed"?"✓":module.status==="locked"?"×":String(module.points)}</i><div><span>{module.subtitle}</span><h3>{module.title}</h3><p>{module.description}</p></div><aside><b>+{module.points} pt</b><small>{module.duration} min · {className(module.classId)}</small><em>{module.status==="completed"?"Completato":module.status==="locked"?`Richiede LV ${module.requiredLevel}`:expanded?"Chiudi":"Apri modulo"}</em></aside></button>{expanded&&module.status!=="completed"?<form className="module-body" onSubmit={event=>void submit(event,module)}><section><span>NUCLEI DEL MODULO</span>{module.lessons.map((lesson,index)=><p key={lesson}><i>0{index+1}</i>{lesson}</p>)}<a href={module.portal.url}>Approfondisci su {module.portal.label} ↗</a></section><fieldset><legend>{module.quiz.question}</legend>{module.quiz.options.map((option,index)=><label key={option}><input type="radio" name={`answer-${module.id}`} checked={answers[module.id]===index} onChange={()=>setAnswers({...answers,[module.id]:index})}/><span>{option}</span></label>)}{error&&busy!==module.id?<p className="training-error">{error}</p>:null}<button disabled={busy===module.id}>{busy===module.id?"Verifica…":"Verifica e completa →"}</button></fieldset></form>:null}</article>})}</div></section>)}
  </>;
}

export function PropagandaPathView({ progression, loading, onTraining }:{ progression:Progression|null; loading:boolean; onTraining:()=>void }) {
  if (loading || !progression) return <ProgressLoading/>;
  const stage = progression.propaganda;
  const levels = [
    {level:1,title:"Condivisione guidata",copy:"Contenuti approvati, nessuna modifica."},
    {level:2,title:"Scelta assistita",copy:"Modello, formato e un canale."},
    {level:3,title:"Adattamento contestuale",copy:"CTA, formati estesi e più canali."},
    {level:4,title:"Redazione autonoma",copy:"Testo originale e proposta di programmazione."},
    {level:5,title:"Regia di campagna",copy:"Campagne, publisher e mix editoriale col ruolo adatto."},
  ];
  return <>
    <ProgressHead eyebrow="PROGRESSIONE PROPAGANDA" title="Più esperienza, più possibilità di scelta." description="Al livello 1 si usano solo materiali approvati. La personalizzazione cresce per gradi e resta sottoposta a trasparenza e verifica."/>
    <section className={`propaganda-stage ${stage.stage}`}><div><span>IL TUO PROFILO EDITORIALE</span><h2>{stage.label}</h2><p>{stage.description}</p><div className="depth-meter"><i><b style={{width:`${stage.depth}%`}}/></i><small>{stage.depth}% profondità di scelta</small></div>{stage.capabilities.length?<ul>{stage.capabilities.map(item=><li key={item}>✓ {item}</li>)}</ul>:null}</div><aside><span>LV</span><strong>{progression.level.current}</strong><small>{progression.level.title}</small></aside></section>
    <section className="propaganda-ladder">{levels.map(item=><article className={progression.level.current>=item.level?"unlocked":item.level===progression.level.current+1?"next":"locked"} key={item.level}><span>LV {item.level}</span><i>{progression.level.current>=item.level?"✓":"·"}</i><h3>{item.title}</h3><p>{item.copy}</p></article>)}</section>
    <section className="propaganda-rules"><div><span>REGOLE PERMANENTI</span><h2>La libertà editoriale non elimina la responsabilità.</h2></div><ul><li><b>Origine visibile</b><span>I contenuti politici dichiarano sempre il progetto che parla.</span></li><li><b>Dati minimi</b><span>Niente profilazione politica individuale per ottimizzare la diffusione.</span></li><li><b>Revisione</b><span>Le bozze più autonome passano attraverso controllo editoriale e fonti.</span></li><li><b>Account autorizzati</b><span>I publisher operano solo su pagine, canali e gruppi collegati volontariamente.</span></li></ul></section>
    <div className="propaganda-cta">{progression.level.current>=1?<a href="https://propaganda.tecnosocialismo.com">Apri Propaganda <b>↗</b></a>:<button onClick={onTraining}>Completa la formazione di base <b>→</b></button>}<span>{progression.level.current>=1?"Il portale applicherà automaticamente i limiti del tuo livello.":`${progression.training.coreCompleted}/${progression.training.coreTotal} moduli fondamentali completati.`}</span></div>
  </>;
}

export function QuestsView({ progression, loading, onQuest }:{ progression:Progression|null; loading:boolean; onQuest:(questId:string,payload:Record<string,unknown>)=>Promise<boolean> }) {
  const [evidence,setEvidence]=useState<Record<string,string>>({});
  const [busy,setBusy]=useState("");
  const [filter,setFilter]=useState<"all"|ProgressQuest["type"]>("all");
  if (loading || !progression) return <ProgressLoading/>;
  const visible=progression.quests.filter(item=>filter==="all"||item.type===filter);
  async function act(questId:string,payload:Record<string,unknown>){setBusy(`${questId}-${payload.action}`);await onQuest(questId,payload);setBusy("")}
  return <>
    <ProgressHead eyebrow="REAL-LIFE QUEST" title="La progressione esce dallo schermo." description="Dal livello 3 puoi partecipare a missioni collegate a eventi reali. Le categorie si sbloccano gradualmente e i contributi vengono verificati."/>
    <section className="quest-unlocks"><article className={progression.level.current>=3?"active":"locked"}><i>CU</i><span>LV 3</span><b>Eventi culturali</b><small>Accoglienza, laboratori, concerti e documentazione</small></article><article className={progression.level.current>=4?"active":"locked"}><i>MP</i><span>LV 4</span><b>Manifestazioni politiche</b><small>Logistica, comunicazione e sicurezza</small></article><article className={progression.level.current>=5?"active":"locked"}><i>MU</i><span>LV 5</span><b>Interventi mutualistici</b><small>Cura, distribuzione e accesso ai servizi</small></article></section>
    <div className="quest-toolbar"><span>FILTRA MISSIONI</span>{([['all','Tutte'],['culturale','Culturali'],['politica','Politiche'],['mutualismo','Mutualismo']] as const).map(([id,label])=><button className={filter===id?"active":""} onClick={()=>setFilter(id)} key={id}>{label}</button>)}</div>
    <section className="quest-grid">{visible.map(quest=><QuestCard quest={quest} evidence={evidence[quest.id]??quest.evidence} setEvidence={value=>setEvidence({...evidence,[quest.id]:value})} busy={busy.startsWith(quest.id)} onAction={payload=>act(quest.id,payload)} key={quest.id}/>)}</section>
    {progression.pendingSubmissions.length?<section className="quest-review"><header><span>VERIFICA COORDINATORE</span><h2>Missioni in attesa</h2></header>{progression.pendingSubmissions.map(item=><article key={`${item.userId}-${item.questId}`}><div><b>{item.questTitle}</b><span>{item.userName} · {new Date(item.submittedAt).toLocaleDateString("it-IT")}</span><p>{item.evidence}</p></div><button onClick={()=>void act(item.questId,{action:"verify",userId:item.userId})}>Verifica</button><button className="reject" onClick={()=>void act(item.questId,{action:"reject",userId:item.userId})}>Respinge</button></article>)}</section>:null}
  </>;
}

function QuestCard({quest,evidence,setEvidence,busy,onAction}:{quest:ProgressQuest;evidence:string;setEvidence:(value:string)=>void;busy:boolean;onAction:(payload:Record<string,unknown>)=>Promise<void>}) {
  const stateLabel={locked:`Livello ${quest.requiredLevel}`,available:"Disponibile",joined:"In corso",submitted:"In verifica",verified:"Completata",rejected:"Da integrare"}[quest.state];
  return <article className={`quest-card ${quest.type} ${quest.state}`}><header><i>{quest.type==="culturale"?"CU":quest.type==="politica"?"MP":"MU"}</i><div><span>{quest.type.toUpperCase()} · LV {quest.requiredLevel}</span><h2>{quest.title}</h2></div><b>{stateLabel}</b></header><p>{quest.description}</p><section><span>OBIETTIVO</span><p>{quest.objective}</p></section><div className="quest-meta"><span>{quest.duration}</span><span>{quest.location}</span><strong>+{quest.points} pt · {className(quest.classId)}</strong></div><footer><div>{quest.portals.map(item=><a href={item.url} key={item.label}>{item.label} ↗</a>)}</div>{quest.state==="available"?<button disabled={busy} onClick={()=>void onAction({action:"join"})}>Aderisci alla missione</button>:null}{quest.state==="joined"||quest.state==="rejected"?<form onSubmit={event=>{event.preventDefault();void onAction({action:"submit",evidence})}}><textarea value={evidence} onChange={event=>setEvidence(event.target.value)} placeholder="Breve resoconto, riferimento all’evento o materiale verificabile"/><button disabled={busy||!evidence.trim()}>{busy?"Invio…":"Invia alla verifica →"}</button></form>:null}{quest.state==="submitted"?<span className="quest-wait">Il coordinatore verificherà il contributo.</span>:null}{quest.state==="verified"?<span className="quest-done">✓ Punti e XP di classe assegnati</span>:null}</footer></article>;
}

export function ClassesView({ progression, loading }:{ progression:Progression|null; loading:boolean }) {
  const [selected,setSelected]=useState<string|null>(null);
  const active=progression?.classes.find(item=>item.id===selected)??null;
  if (loading || !progression) return <ProgressLoading/>;
  return <>
    <ProgressHead eyebrow="SPECIALIZZAZIONI" title="Non scegliere una classe. Costruiscile tutte." description="Ogni contributo alimenta una competenza specifica. Puoi concentrarti su una direzione senza perdere l’accesso alle altre."/>
    <section className="class-principle"><strong>6</strong><div><span>CLASSI PARALLELE</span><h2>Il livello generale apre le possibilità.<br/>Le classi raccontano come contribuisci.</h2></div><p>Formazione, propaganda e missioni reali assegnano sia punti generali sia esperienza alla classe più coinvolta.</p></section>
    <section className="class-grid">{progression.classes.map(item=><ClassCard item={item} active={selected===item.id} onClick={()=>setSelected(selected===item.id?null:item.id)} key={item.id}/>)}</section>
    {active?<section className="class-detail"><header><i>{active.mark}</i><div><span>CLASSE · LIVELLO {active.level}</span><h2>{active.name}</h2><p>{active.description}</p></div><button onClick={()=>setSelected(null)}>×</button></header><div><section><span>ABILITÀ</span>{active.abilities.map((ability,index)=><article className={index<active.level?"unlocked":"locked"} key={ability}><i>{index<active.level?"✓":index+1}</i><b>{ability}</b><small>{index<active.level?"Attiva":`Livello classe ${index+1}`}</small></article>)}</section><aside><span>PORTALI COLLEGATI</span>{active.portals.map(portal=><p key={portal}>{portal}<b>↗</b></p>)}</aside></div></section>:null}
  </>;
}

function ClassCard({item,active,onClick}:{item:ProgressClass;active:boolean;onClick:()=>void}) {return <button className={`class-card ${active?"active":""}`} onClick={onClick}><header><i>{item.mark}</i><span>CLASSE</span><b>LV {item.level}</b></header><h2>{item.name}</h2><p>{item.description}</p><div><i><b style={{width:`${item.progress}%`}}/></i><span>{item.xp} XP</span><small>{item.nextXp===null?"Maestria":`${item.remaining} al prossimo livello`}</small></div><footer>{item.portals.slice(0,3).join(" · ")} <b>→</b></footer></button>}

function ProgressHead({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) {return <header className="progress-head"><div><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></div></header>}
function ProgressLoading(){return <div className="progress-loading"><i/><i/><i/><span>Caricamento del percorso…</span></div>}
function className(id:string){return ({comunicatore:"Comunicatore",organizzatore:"Organizzatore",mutualista:"Mutualista",formatore:"Formatore",costruttore:"Costruttore",ricercatore:"Ricercatore"} as Record<string,string>)[id]??id}
