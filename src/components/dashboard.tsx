'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Radar, Telescope, Layers3, BookOpen, FileText, Settings2, Search, ArrowUpRight, ArrowRight, ChevronDown, X, Play, Bookmark, Check, Clock3, Sparkles, Globe2, ScanLine, CircleHelp, RefreshCw, Plus, ExternalLink, Download, LogIn, LogOut, Menu, Activity, ShieldCheck, CircleDot, AlertCircle, SlidersHorizontal, BrainCircuit, FolderKanban, Library } from 'lucide-react';
import { demoData } from '@/lib/demo';
import type { Channel, ManagedChannel, Opportunity, RadarData, Settings, UniverseCompetitor } from '@/lib/types';
import ProviderSettings from './provider-settings';
import ChannelManagement from './channel-management';
import ChannelAnalysis from './channel-analysis';
import MissionControl from './mission-control';
import CompetitorUniverse from './competitor-universe';
import ChannelDnaPage from './channel-dna-page';
import ChannelBrainPage from './channel-brain-page';
import OwnedMediaLibraryWorkspace from './owned-media-library-workspace';
import FactoryControlWorkspace from './factory-control-workspace';
import ProductionAutonomyPanel from './production-autonomy-panel';
import PriorityContentModels from './priority-content-models';

type View = 'mission' | 'factory' | 'universe' | 'universeDna' | 'radar' | 'analysis' | 'reports' | 'opportunities' | 'management' | 'channelBrain' | 'library' | 'memory' | 'scripts' | 'activity' | 'settings';
const nav = [{id:'mission',label:'Mission Control',icon:Sparkles},{id:'factory',label:'Factory Control',icon:Activity},{id:'universe',label:'Universe',icon:Globe2},{id:'radar',label:'Radar de nichos',icon:Radar},{id:'analysis',label:'Análise de Canal',icon:BrainCircuit},{id:'reports',label:'Opportunity Reports',icon:Sparkles},{id:'opportunities',label:'Oportunidades',icon:Layers3},{id:'management',label:'Gestão de projetos',icon:FolderKanban},{id:'library',label:'Biblioteca de Mídia',icon:Library},{id:'memory',label:'Memória & pesquisa',icon:BookOpen},{id:'scripts',label:'Roteiros',icon:FileText},{id:'activity',label:'Atividade',icon:Clock3}] as const;
const titles: Record<View,string> = {mission:'Mission Control',factory:'Factory Control',universe:'Competitor Universe',universeDna:'Channel DNA',radar:'Radar de nichos',analysis:'Análise de Canal',reports:'Opportunity Reports',opportunities:'Oportunidades',management:'Gestão de projetos',channelBrain:'Channel Brain',library:'Biblioteca de Mídia',memory:'Memória & pesquisa',scripts:'Estúdio de roteiros',activity:'Atividade da operação',settings:'Configuração do radar'};
function compact(n:number){return new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1}).format(n);}
function date(s:string){return new Date(s).toLocaleDateString('pt-BR',{day:'2-digit',month:'short'});}
function age(c:Channel){return Math.max(0,Math.floor((new Date(c.observedAt).getTime()-new Date(c.video.publishedAt).getTime())/3600000));}
function exportText(name:string,text:string){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const STORAGE='cacadores-demo-v1';

export default function Dashboard(){
 const [data,setData]=useState<RadarData>(demoData),[view,setView]=useState<View>('mission'),[query,setQuery]=useState(''),[niche,setNiche]=useState('Todos os nichos'),[language,setLanguage]=useState('Todos os idiomas'),[filter,setFilter]=useState('all'),[selected,setSelected]=useState<Channel|null>(null),[detailTab,setDetailTab]=useState('anatomy'),[toast,setToast]=useState(''),[radarError,setRadarError]=useState(''),[busy,setBusy]=useState(''),[showLogin,setShowLogin]=useState(false),[mobile,setMobile]=useState(false),[password,setPassword]=useState(''),[loginError,setLoginError]=useState(''),[draftSettings,setDraftSettings]=useState<Settings>(defaultCopy()),[contextTitle,setContextTitle]=useState(''),[contextText,setContextText]=useState(''),[note,setNote]=useState(''),[analysisFocusId,setAnalysisFocusId]=useState(''),[universeDnaId,setUniverseDnaId]=useState(''),[universeOperatorRequest,setUniverseOperatorRequest]=useState<{kind:'universe-dna'|'universe-market'|'channel-study';ids?:string[];input?:string;requestId:number}|null>(null),[channelBrainId,setChannelBrainId]=useState(''),[channelBrainInitialTab,setChannelBrainInitialTab]=useState<'constitution'|'content'|'publish'>('constitution');
 const clearUniverseOperatorRequest=useCallback(()=>setUniverseOperatorRequest(null),[]);
 const dialogRef=useRef<HTMLDialogElement>(null),loginRef=useRef<HTMLDialogElement>(null);
 const refresh=useCallback(async(clearDemoOnFailure=false)=>{try{const res=await fetch('/api/radar',{cache:'no-store'});const body=await res.json().catch(()=>({}));if(!res.ok)throw new Error(body?.message??body?.error??'Não foi possível atualizar o radar.');let next=body as RadarData;if(next.mode==='demo'){const stored=localStorage.getItem(STORAGE);if(stored){try{const own=JSON.parse(stored);next={...next,managedChannels:own.managedChannels??next.managedChannels,decisions:own.decisions??[],contexts:own.contexts??[],settings:{...next.settings,...(own.settings??{}),languages:['en']}};}catch{localStorage.removeItem(STORAGE);}}}setRadarError('');setData(next);setDraftSettings(next.settings);}catch(e){const message=e instanceof Error?e.message:'Falha ao carregar o radar real.';setRadarError(message);if(clearDemoOnFailure){setData(prev=>({...prev,mode:'live',authenticated:true,channels:[],gaps:[],managedChannels:[],lastUpdated:null}));}setToast(clearDemoOnFailure?`Sessão autorizada, mas o radar live falhou: ${message}`:'O servidor não respondeu. Você está vendo apenas a demonstração.');}},[]);
 useEffect(()=>{void refresh();},[refresh]);
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search);
  const youtube=params.get('youtube');
  const id=params.get('channelId')??'';
  if(!id||!data.managedChannels.some(channel=>channel.id===id))return;
  if(youtube==='pending'){
   setView('management');
   setToast('Canal YouTube identificado. Confirme o vínculo antes de salvar a conexão.');
   return;
  }
  if(youtube!=='connected')return;
  setChannelBrainId(id);
  setChannelBrainInitialTab('publish');
  setView('channelBrain');
  setToast('Canal do YouTube conectado. Revise a conexão e a fila de publicação.');
  params.delete('youtube');params.delete('channelId');
  const query=params.toString();
  window.history.replaceState({},'',window.location.pathname+(query?'?'+query:''));
 },[data.managedChannels]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),6500);return()=>clearTimeout(t);},[toast]);
 useEffect(()=>{if(selected){dialogRef.current?.showModal();}else dialogRef.current?.close();},[selected]);
 useEffect(()=>{if(showLogin)loginRef.current?.showModal();else loginRef.current?.close();},[showLogin]);
 useEffect(()=>{if(!data.authenticated)return;const timer=setInterval(()=>{if(document.visibilityState==='visible')void refresh();},300000);return()=>clearInterval(timer);},[data.authenticated,refresh]);
 function demoSave(next:RadarData){setData(next);localStorage.setItem(STORAGE,JSON.stringify({managedChannels:next.managedChannels,decisions:next.decisions,contexts:next.contexts,settings:next.settings}));}
 function saveManagedChannel(managedChannel:ManagedChannel){if(data.mode==='demo'){const exists=data.managedChannels.some(item=>item.id===managedChannel.id);demoSave({...data,managedChannels:exists?data.managedChannels.map(item=>item.id===managedChannel.id?managedChannel:item):[managedChannel,...data.managedChannels]});setToast(exists?'Canal atualizado no portfólio desta demonstração.':'Canal adicionado ao portfólio desta demonstração.');return;}void action({action:'managedChannel',managedChannel},'managedChannel');}
 async function action(payload:Record<string,unknown>,key:string){setBusy(key);try{const res=await fetch('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});const result=await res.json();if(!res.ok)throw new Error(result.error??result.message??'Não foi possível concluir.');setToast(result.message??'Solicitação registrada.');await refresh();return true;}catch(e){setToast(e instanceof Error?e.message:'Falha na solicitação.');return false;}finally{setBusy('');}}
 async function discoverApprovedUniverseModels(modelIds?:string[]){
  setBusy('universePriorityDiscover');
  try{
   const res=await fetch('/api/universe-priority-discovery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(modelIds?.length?{priorityModelIds:modelIds}:{})});
   const result=await res.json().catch(()=>({}));
   if(!res.ok)throw new Error(result.error??result.message??'Falha ao pesquisar os modelos aprovados.');
   setToast(result.message??'Pesquisa do Universe concluída.');
   await refresh();
   return true;
  }catch(e){
   setToast(e instanceof Error?e.message:'Falha na pesquisa de modelos aprovados.');
   return false;
  }finally{setBusy('');}
 }
 async function importUniverse(inputs:string[]){
  setBusy('universeImport');
  let imported=0,failed=0;
  try{
   for(let i=0;i<inputs.length;i+=25){
    const batch=inputs.slice(i,i+25);
    const res=await fetch('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'universeImport',universeInputs:batch})});
    const result=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(result.error??result.message??'Falha ao importar lote do Universe.');
    imported+=Number(result.details?.imported??0);
    failed+=Number(result.details?.failed??0);
   }
   await refresh();
   setToast(`Universe atualizado: ${imported} canal(is) importado(s) e ${failed} falha(s).`);
  }catch(e){
   setToast(e instanceof Error?e.message:'Falha ao importar concorrentes.');
   await refresh();
  }finally{setBusy('');}
 }
 async function analyzeUniverseCompetitor(competitor:UniverseCompetitor){
  const ok=await action({action:'channelStudy',channelInput:competitor.url},'channelStudy');
  if(ok){setAnalysisFocusId(`channel-study:${competitor.channelId}`);setView('analysis');}
 }
 function switchView(id:View){setView(id);setMobile(false);}
 function open(c:Channel,tab='anatomy'){setSelected(c);setDetailTab(tab);setNote('');}
 function remember(c:Channel,o?:Opportunity,decision:'approved'|'rejected'|'note'='approved'){
  if(data.mode==='demo'){demoSave({...data,decisions:[{id:crypto.randomUUID(),channelId:c.id,opportunityId:o?.id,decision,reason:note||`Hipótese selecionada: ${o?.name??c.name}`,createdAt:new Date().toISOString()},...data.decisions]});setToast('Escolha salva nesta demonstração, apenas neste navegador.');return;}
  void action({action:'decision',channelId:c.id,opportunityId:o?.id,decision,reason:note||`Selecionado: ${o?.name??c.name}`},'decision');
 }
 function draftScript(c:Channel,o:Opportunity){if(data.mode==='demo'){setToast('A criação de roteiros reais exige entrar na operação e conectar a OpenAI.');return;}void action({action:'script',channelId:c.id,opportunityId:o.id},'script');}
 const visible=data.channels.filter(c=>(niche==='Todos os nichos'||c.niche===niche)&&(language==='Todos os idiomas'||c.language===language)&&(`${c.name} ${c.description} ${c.niche} ${c.lens}`.toLowerCase().includes(query.toLowerCase()))&&(filter==='all'||(filter==='new'&&c.status==='new')||(filter==='analyzed'&&!!c.analysis)||(filter==='saved'&&data.decisions.some(d=>d.channelId===c.id&&d.decision==='approved'))));
 const allOpportunities=data.channels.flatMap(c=>(c.analysis?.opportunities??[]).map(o=>({channel:c,opportunity:o})));
 const gapCount=data.gaps?.length??0;
 const visibleContexts=data.contexts.filter(item=>item.id!=='factory-control:live');
 const selectedLive=selected?data.channels.find(c=>c.id===selected.id)??selected:null;
 const universeDnaCompetitor=(data.universeCompetitors??[]).find(item=>item.id===universeDnaId||item.channelId===universeDnaId)??null;
 const channelBrainChannel=data.managedChannels.find(item=>item.id===channelBrainId)??null;
 const channelBrain=(data.channelBrains??[]).find(item=>item.channelId===channelBrainId)??null;
 const updateTime=data.lastUpdated?new Date(data.lastUpdated).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):null;
 return <div className="app-shell">
  <aside className={`sidebar ${mobile?'is-open':''}`}>
   <a className="brand" href="/" aria-label="Caçadores de Nichos, início"><span className="brand-mark"><Radar size={25}/></span><span>caçadores<span className="brand-bottom">DE NICHOS</span></span></a>
   <div className="workspace-chip"><span className="workspace-avatar">CN</span><span>Minha operação<small>Inteligência editorial</small></span><ChevronDown size={14}/></div>
   <span className="nav-label">EXPLORAR</span>
   <nav aria-label="Navegação principal">{nav.map(n=><button key={n.id} className={`nav-item ${view===n.id||(n.id==='universe'&&view==='universeDna')||(n.id==='management'&&view==='channelBrain')?'active':''}`} onClick={()=>switchView(n.id)}><n.icon size={19}/>{n.label}{n.id==='mission'&&((data.missionBrief?.productionQueue.length??0)+(data.missionBrief?.decisionsNeeded.length??0))>0&&<span className="nav-count">{(data.missionBrief?.productionQueue.length??0)+(data.missionBrief?.decisionsNeeded.length??0)}</span>}{n.id==='universe'&&(data.universeCompetitors?.length??0)>0&&<span className="nav-count">{data.universeCompetitors?.length??0}</span>}{n.id==='reports'&&(data.opportunityReports?.length??0)>0&&<span className="nav-count">{data.opportunityReports?.length??0}</span>}{n.id==='opportunities'&&(allOpportunities.length+gapCount)>0&&<span className="nav-count">{allOpportunities.length+gapCount}</span>}</button>)}</nav>
   <div className="sidebar-bottom"><div className="operation-state"><span className={`status-orb ${data.settings.enabled&&data.mode==='live'?'on':''}`}/><span>{data.mode==='demo'?'Modo demonstração':data.settings.enabled?'Radar habilitado':'Radar pausado'}<small>{data.mode==='demo'?'Explore antes de conectar':'Pesquisas com limites definidos'}</small></span></div><button className={`nav-item ${view==='settings'?'active':''}`} onClick={()=>switchView('settings')}><Settings2 size={19}/>Configurações</button><button className="nav-item" onClick={()=>{setView('settings');setToast('As conexões são configuradas no ambiente seguro da aplicação.');}}><CircleHelp size={19}/>Conexões & ajuda</button><div className="profile"><span>CN</span><div>Caçadores de Nichos<small>Operação independente</small></div></div></div>
  </aside>
  <div className="main-shell">
   <header className="topbar"><div className="breadcrumb"><button className="icon-button mobile-toggle" aria-label="Abrir menu" onClick={()=>setMobile(!mobile)}><Menu size={21}/></button><span>Workspace</span><span className="slash">/</span><strong>{titles[view]}</strong></div><div className="top-actions"><span className="top-status"><span className="status-orb"/>{data.mode==='demo'?'Prévia da plataforma':updateTime?`Atualizado às ${updateTime}`:'Aguardando primeira coleta'}</span>{data.authenticated?<button className="button subtle small" onClick={async()=>{await fetch('/api/auth',{method:'DELETE'});void refresh();}}><LogOut size={15}/>Sair</button>:<button className="button subtle small" onClick={()=>setShowLogin(true)}><LogIn size={15}/>Entrar na operação</button>}</div></header>
   <main>
    {radarError&&data.mode==='live'&&<div className="info-strip"><AlertCircle size={18}/><span><strong>Operação autenticada, mas os dados reais não carregaram.</strong> {radarError}</span></div>}
    {data.mode==='demo'&&<div className="demo-notice"><span><CircleDot size={15}/><strong>Demonstração</strong><span>Canais e números fictícios. Nenhuma pesquisa real foi executada.</span></span><button onClick={()=>switchView('settings')}>Configurar conexões <ArrowRight size={14}/></button></div>}
    {view!=='universeDna'&&view!=='channelBrain'&&<div className="page-heading"><div><div className="eyebrow">CAÇADORES DE NICHOS <span>/</span> INTELIGÊNCIA EDITORIAL</div><h1>{titles[view]}<span className="heading-dot">.</span></h1><p>{({mission:'Abra a plataforma e encontre apenas o que exige decisão ou produção.',factory:'Acompanhe agentes, vídeos, etapas, progresso, bloqueios e performance em uma única visão.',universe:'Seu mercado conhecido organizado para revelar sinais, curvas e lacunas.',radar:'Os próximos grandes canais começam com um sinal.',analysis:'Desmonte o que viralizou e encontre pequenos canais do mesmo nicho.',reports:'Transforme análises de canal em curvas, lacunas e conceitos executáveis.',opportunities:'Novas perspectivas para demandas que merecem investigação.',management:'Separe projetos editoriais dos canais YouTube usados como destinos de publicação.',memory:'O contexto que transforma a próxima decisão.',scripts:'Da hipótese editorial ao texto pronto para revisar.',activity:'Cada pesquisa, análise e decisão em um só lugar.',settings:'Defina onde procurar e quando uma descoberta merece atenção.',universeDna:'Leia o Channel DNA completo, suas evidências e relação com o mercado.',channelBrain:'Memória editorial permanente, progressão narrativa e learnings do canal.',library:'Seu acervo próprio vem antes de qualquer banco externo: upload, organização, busca e reutilização.'})[view]}</p></div>{view==='radar'&&<button className="button primary" disabled={!!busy} onClick={()=>data.mode==='demo'?(setView('settings'),setToast('Conecte a operação para executar a primeira pesquisa real.')):void action({action:'scan'},'scan')}><ScanLine size={18} className={busy==='scan'?'spin':''}/>{busy==='scan'?'Iniciando…':'Pesquisar agora'}</button>}</div>}
    {view==='mission'&&<MissionControl
      brief={data.missionBrief}
      mode={data.mode}
      busy={busy}
      searchBudget={data.youtubeSearchBudget}
      pilotDecisions={data.decisions.filter(item=>item.kind==='universe-pilot')}
      managedChannels={data.managedChannels}
      onRun={()=>action({action:'mission'},'mission')}
      onOpenStudy={(channelStudyId)=>{setAnalysisFocusId(channelStudyId);setView('analysis');}}
      onPilotDecision={(gapId,decision)=>action({
        action:'universePilotDecision',
        universeGapId:gapId,
        decision,
        reason:decision==='approved'?'Piloto aprovado no Mission Control.':'Piloto rejeitado no Mission Control.'
      },'universePilotDecision')}
      onPilotHandoff={(decisionId,channelId)=>action({
        action:'universePilotHandoff',
        decisionId,
        channelId
      },'universePilotHandoff')}
      onOpenPilotHandoff={(channelId)=>{
        setChannelBrainId(channelId);
        setChannelBrainInitialTab('content');
        setView('channelBrain');
        window.scrollTo({top:0,behavior:'smooth'});
      }}
    />}
    {view==='factory'&&<FactoryControlWorkspace context={data.contexts.find(item=>item.id==='factory-control:live')}/>}
    {view==='universe'&&<CompetitorUniverse
      competitors={data.universeCompetitors??[]}
      priorityModels={data.priorityContentModels??[]}
      priorityDiscovery={data.universePriorityDiscovery}
      intelligence={data.universeMarketIntelligence}
      queue={data.universeQueue}
      mode={data.mode}
      busy={busy}
      onImport={importUniverse}
      onRefresh={(ids)=>action({action:'universeRefresh',universeIds:ids},'universeRefresh')}
      onIntelligence={(ids)=>action({action:'universeIntelligence',universeIds:ids},'universeIntelligence')}
      onCurves={()=>action({action:'universeCurves'},'universeCurves')}
      onAnatomy={analyzeUniverseCompetitor}
      onQueue={()=>action({action:'universeQueue'},'universeQueue')}
      onPriorityDiscover={discoverApprovedUniverseModels}
      operatorRequest={universeOperatorRequest}
      onOperatorRequestHandled={clearUniverseOperatorRequest}
      onChannelStudyImported={async(studyId)=>{await refresh();setAnalysisFocusId(studyId);setView('analysis');}}
      onOpenDna={(competitor)=>{setUniverseDnaId(competitor.id);setView('universeDna');window.scrollTo({top:0,behavior:'smooth'});}}
    />}
    {view==='universeDna'&&<ChannelDnaPage
      competitor={universeDnaCompetitor}
      intelligence={data.universeMarketIntelligence}
      busy={busy}
      onBack={()=>{setUniverseDnaId('');setView('universe');}}
      onUpdateDna={()=>universeDnaCompetitor?action({action:'universeIntelligence',universeIds:[universeDnaCompetitor.id]},'universeIntelligence'):Promise.resolve(false)}
      onRefresh={()=>universeDnaCompetitor?action({action:'universeRefresh',universeIds:[universeDnaCompetitor.id]},'universeRefresh'):Promise.resolve(false)}
      onAnalyze={()=>universeDnaCompetitor?analyzeUniverseCompetitor(universeDnaCompetitor):Promise.resolve()}
    />}
    {view==='radar'&&<>
     <div className="metrics"><div className="metric"><span className="metric-icon"><Telescope size={20}/></span><div><span>Canais no radar</span><strong>{String(data.channels.length).padStart(2,'0')}</strong></div><small>{data.mode==='demo'?'exemplos de canais':'canais encontrados'}</small></div><div className="metric"><span className="metric-icon"><ScanLine size={20}/></span><div><span>Prontos para investigar</span><strong>{String(data.channels.filter(c=>c.status==='new').length).padStart(2,'0')}</strong></div><small>aguardando análise</small></div><div className="metric"><span className="metric-icon orange"><Sparkles size={20}/></span><div><span>Lacunas mapeadas</span><strong>{String(gapCount).padStart(2,'0')}</strong></div><small>{data.mode==='demo'?'hipóteses ilustrativas':'combinações para investigar'}</small></div></div>
     <PriorityContentModels models={data.priorityContentModels??[]}/>
     <section className="briefing"><div className="briefing-main"><div className="briefing-label"><span className="briefing-pip"/>{data.mode==='demo'?'COMO SEU RADAR VAI TRABALHAR':'MATRIZ DE REFERÊNCIAS'}</div><h2>Monitore o que funciona.<br/><span>Procure o que está faltando.</span></h2><p>Referências faceless do catálogo, sinais adjacentes e lacunas entre formato, nicho e perspectiva.</p><button onClick={()=>setView('opportunities')}>Ver lacunas da matriz <ArrowUpRight size={16}/></button></div><div className="criteria-orbit" aria-label="Critérios configurados"><div className="radar-grid"><div className="radar-ring ring1"/><div className="radar-ring ring2"/><div className="radar-ring ring3"/><div className="radar-axis"/><div className="radar-center"><Radar size={28}/></div></div><div className="criteria-chip chip-one"><span>SINAL DE ALCANCE</span><strong>{compact(data.settings.minViews)}+</strong></div><div className="criteria-chip chip-two"><span>RECÊNCIA FORTE</span><strong>até {data.settings.maxVideoAgeHours}h</strong></div><div className="criteria-chip chip-three"><span>US · EN · LONG FORM</span><strong>obrigatório</strong></div></div></section>
     <div className="section-heading"><div><h2>Descobertas para explorar <span className="count-pill">{visible.length}</span></h2><p>{data.mode==='demo'?'Explore o caminho de uma descoberta até cinco novas perspectivas.':'Somente canais que passam por TODOS os filtros obrigatórios aparecem aqui: alcance, recência, canal novo/enxuto e breakout sobre inscritos.'}</p></div><button className="icon-button" aria-label="Atualizar resultados" onClick={()=>void refresh()}><RefreshCw size={18}/></button></div>
     <div className="filter-bar"><div className="segmented" aria-label="Filtrar canais">{[['all','Todos'],['new','Novos'],['analyzed','Analisados'],['saved','Salvos']].map(([id,label])=><button key={id} aria-pressed={filter===id} className={filter===id?'selected':''} onClick={()=>setFilter(id)}>{label}</button>)}</div><div className="filters"><label className="search-field"><Search size={17}/><input aria-label="Buscar canais" placeholder="Buscar canal ou perspectiva…" value={query} onChange={e=>setQuery(e.target.value)}/></label><select aria-label="Filtrar nicho" value={niche} onChange={e=>setNiche(e.target.value)}><option>Todos os nichos</option>{[...new Set(data.channels.map(c=>c.niche))].map(n=><option key={n}>{n}</option>)}</select><select aria-label="Filtrar idioma" value={language} onChange={e=>setLanguage(e.target.value)}><option>Todos os idiomas</option>{[...new Set(data.channels.map(c=>c.language))].map(l=><option key={l}>{l}</option>)}</select></div></div>
     <div className="channel-grid">{visible.map((c)=><article className="channel-card" key={c.id}><button className={`channel-cover cover-${c.id}`} onClick={()=>open(c,'evidence')} aria-label={`Ver evidências de ${c.name}`} style={c.demo?{backgroundImage:'url(/concept-atlas.png)',backgroundPosition:c.id==='demo-stone'?'left center':c.id==='demo-orbit'?'center center':'right center'}:{backgroundImage:`url("${c.video.thumbnail}")`,backgroundSize:'cover'}}><span className="cover-top"><span className="cover-badge"><Play size={11} fill="currentColor"/>{c.format.split(' · ')[0]}</span>{c.demo&&<span className="cover-demo">EXEMPLO</span>}{c.reference&&<span className="cover-demo">{c.reference.tier}</span>}</span><span className="cover-bottom"><span>{c.demo?'CONCEITO EDITORIAL':c.video.title}</span><strong>{c.id==='demo-stone'?'A primeira economia':c.id==='demo-orbit'?'O arquivo humano':c.id==='demo-cargo'?'Reserva da nave':''}</strong></span><span className="cover-arrow"><ArrowUpRight size={20}/></span></button><div className="card-content"><div className="channel-name"><span className={`avatar avatar-${c.niche}`} aria-hidden="true">{c.name.split(' ').map(x=>x[0]).slice(0,2).join('')}</span><div><h3>{c.name}</h3><span>{c.subscribers===null?'Inscritos não disponíveis':`${compact(c.subscribers)} inscritos`} <b>·</b> {c.videoCount} vídeos</span></div><button className="icon-button save-button" aria-label={`Salvar ${c.name}`} onClick={()=>remember(c)}><Bookmark size={19} fill={data.decisions.some(d=>d.channelId===c.id&&d.decision==='approved')?'currentColor':'none'}/></button></div><div className="tags">{c.reference&&<span className="tag orange">CATÁLOGO</span>}<span className="tag">{c.niche}</span><span className="tag blue">{c.format.includes(' · ')?c.format.split(' · ')[1]:c.format}</span><span className="language"><Globe2 size={12}/>{c.language}</span></div><p className="card-description">{c.description}</p><div className="signal-row"><span><strong>{compact(c.video.views)}</strong> visualizações</span><span><Clock3 size={13}/>{age(c)}h na observação</span></div><div className="card-footer"><span className={`card-state ${c.analysis?'analyzed':''}`}><span/>{c.analysis?'Anatomia disponível':c.status==='watching'?'Em acompanhamento':'Para investigar'}</span><button onClick={()=>open(c,c.analysis?'anatomy':'evidence')}>Explorar <ArrowRight size={15}/></button></div></div></article>)}</div>
     {!visible.length&&<Empty icon={<Telescope size={30}/>} title={data.channels.length?'Nenhum canal com esses filtros':'Seu radar está pronto para começar'} description={data.channels.length?'Tente outro nicho, idioma ou termo de busca.':'Conecte o YouTube e execute a primeira pesquisa. A base real começa vazia.'}/>}
     <div className="bottom-note"><ShieldCheck size={15}/><span>Evidência antes de convicção. Cada proposta é uma hipótese até ser testada.</span><span className="footer-version">CAÇADORES / V0.1</span></div>
    </>}
    {view==='library'&&<OwnedMediaLibraryWorkspace/>}
    {view==='analysis'&&<ChannelAnalysis studies={data.channelStudies??[]} reports={data.opportunityReports??[]} mode={data.mode} busy={busy} selectedStudyId={analysisFocusId||undefined} onAnalyze={(channelInput)=>action({action:'channelStudy',channelInput},'channelStudy')} onGenerateReport={(channelStudyId)=>action({action:'opportunityReport',channelStudyId},'opportunityReport')}/>}
    {view==='reports'&&<>
      <div className="info-strip"><Sparkles size={19}/><span><strong>Opportunity Report</strong> transforma uma Análise de Canal em curva, validação estrutural, saturação, Viral DNA, três transferências e um conceito de canal executável.</span></div>
      {!data.channelStudies?.length?<Empty icon={<Sparkles size={30}/>} title="Analise um canal primeiro" description="O Opportunity Report nasce de uma Análise de Canal real. Depois que houver uma análise salva, ela aparecerá aqui pronta para gerar o relatório." action={<button className="button primary" onClick={()=>setView('analysis')}>Ir para Análise de Canal <ArrowRight size={16}/></button>}/>:<>
       <div className="section-heading"><div><h2>Canais prontos para Opportunity Report <span className="count-pill">{data.channelStudies.length}</span></h2><p>Escolha uma análise existente. Você pode gerar o primeiro relatório ou atualizar um relatório já salvo.</p></div></div>
       <div className="opportunity-grid">
        {data.channelStudies.map((study,index)=>{
         const report=(data.opportunityReports??[]).find(item=>item.channelStudyId===study.id);
         return <article className="opportunity-card" key={study.id}>
          <div className="opportunity-top"><span className="big-number">{String(index+1).padStart(2,'0')}</span><span className={`tag ${report?'green':'orange'}`}>{report?'Relatório disponível':'Pronto para gerar'}</span></div>
          <h2>{study.source.name}</h2>
          <p>{report?report.thesis:study.anatomy.executiveSummary}</p>
          <div className="proposal-difference"><span>CURVA / NICHE LOCK</span><p>{report?report.curve.thesis:`${study.nicheProfile.primaryNiche} → ${study.nicheProfile.subniche}`}</p></div>
          {report&&<div className="proposal-difference"><span>VALIDAÇÃO</span><p>{report.validation.classification} · {report.validation.independentCreators} criador(es) independente(s) · {report.validation.supportingVideos} vídeo(s) de suporte.</p></div>}
          {report&&<div className="study-chips">{report.transfers.map(item=><span key={item.id}>{item.label}: {item.targetNiche}</span>)}</div>}
          {report&&<ProductionAutonomyPanel subjectType="opportunity-report" subjectId={report.id} mode={data.mode}/>}
          <div className="proposal-actions">
           <button className="button primary small" disabled={data.mode==='demo'||!!busy} onClick={()=>void action({action:'opportunityReport',channelStudyId:study.id},'opportunityReport')}><Sparkles size={15}/>{report?'Atualizar relatório':'Gerar Opportunity Report'}</button>
           <button className="button subtle small" onClick={()=>{setAnalysisFocusId(study.id);setView('analysis');}}>Abrir relatório completo <ArrowUpRight size={15}/></button>
          </div>
         </article>;
        })}
       </div>
      </>}
     </>}
    {view==='opportunities'&&(
      <>
       <div className="info-strip">
        <Sparkles size={19}/>
        <span>Catálogo de referências → padrões recorrentes → lacunas de formato × nicho → análise comparativa antes de criar.</span>
       </div>

       {gapCount>0&&(
        <>
         <div className="section-heading">
          <div>
           <h2>Lacunas da matriz <span className="count-pill">{gapCount}</span></h2>
           <p>Combinações pouco representadas no catálogo. São hipóteses para investigar, não demanda comprovada.</p>
          </div>
         </div>
         <div className="opportunity-grid">
          {data.gaps.map((g,i)=>(
           <article className="opportunity-card" key={g.id}>
            <div className="opportunity-top">
             <span className="big-number">{String(i+1).padStart(2,'0')}</span>
             <span className="tag orange">Lacuna a investigar</span>
            </div>
            <h2>{g.format} × {g.niche}</h2>
            <p>{g.rationale}</p>
            <div className="proposal-difference">
             <span>EVIDÊNCIA DA MATRIZ</span>
             <p>
              {g.directReferences.length>0
               ? <>Referência direta: {g.directReferences.join(', ')}. </>
               : <>Nenhuma referência direta no catálogo. </>}
              Analogias úteis: {g.analogReferences.join(', ')}.
             </p>
            </div>
            {g.observedChannels.length>0&&(
             <small>Sinais adjacentes já encontrados: {g.observedChannels.join(', ')}</small>
            )}
            <div className="proposal-actions">
             <button className="button subtle small" onClick={()=>{setNiche(g.niche);setView('radar');}}>
              Ver referências <ArrowUpRight size={15}/>
             </button>
            </div>
           </article>
          ))}
         </div>
        </>
       )}

       <div className="section-heading">
        <div>
         <h2>Oportunidades aprofundadas <span className="count-pill">{allOpportunities.length}</span></h2>
         <p>Geradas somente depois da análise comparativa de uma referência com seus pares.</p>
        </div>
       </div>
       <div className="opportunity-grid">
        {allOpportunities.map(({channel:c,opportunity:o},i)=>(
         <article className="opportunity-card" key={`${c.id}-${o.id}`}>
          <div className="opportunity-top">
           <span className="big-number">{String(i+1).padStart(2,'0')}</span>
           <span className="tag orange">Hipótese editorial</span>
          </div>
          <h2>{o.name}</h2>
          <p>{o.lens}</p>
          {o.gap&&(
           <div className="proposal-difference">
            <span>LACUNA EXPLORADA</span>
            <p>{o.gap}</p>
           </div>
          )}
          <div className="proposal-difference">
           <span>O QUE MUDA</span>
           <p>{o.difference}</p>
          </div>
          {o.demandEvidence&&o.demandEvidence.length>0&&(
           <div className="proposal-difference">
            <span>EVIDÊNCIA DE DEMANDA</span>
            <p>{o.demandEvidence.join(' · ')}</p>
           </div>
          )}
          <small>Referência: {c.name}</small>
          <div className="proposal-actions">
           <button className="button primary small" onClick={()=>remember(c,o)}>
            <Bookmark size={15}/>Selecionar
           </button>
           <button className="button subtle small" onClick={()=>open(c,'opportunities')}>
            Ver proposta <ArrowUpRight size={15}/>
           </button>
          </div>
         </article>
        ))}
       </div>

       {gapCount===0&&allOpportunities.length===0&&(
        <Empty
         icon={<Layers3 size={30}/>}
         title="A matriz ainda está sendo construída"
         description="Execute uma pesquisa para resolver as referências do catálogo e mapear as primeiras lacunas."
        />
       )}
      </>
     )}
    {view==='management'&&<ChannelManagement items={data.managedChannels} brains={data.channelBrains??[]} radarChannels={data.channels} demo={data.mode==='demo'} onSave={saveManagedChannel} onMessage={setToast} onOpenBrain={(channel)=>{setChannelBrainId(channel.id);setChannelBrainInitialTab('constitution');setView('channelBrain');window.scrollTo({top:0,behavior:'smooth'});}}/>}
    {view==='channelBrain'&&<ChannelBrainPage channel={channelBrainChannel} brain={channelBrain} initialTab={channelBrainInitialTab} onBack={()=>{setChannelBrainId('');setChannelBrainInitialTab('constitution');setView('management');}} onSaved={refresh}/>} 
    {view==='memory'&&<div className="memory-layout"><section className="panel"><div className="panel-heading"><BrainCircuit size={20}/><h2>Adicionar contexto</h2></div><p>Registre restrições, aprendizados e informações que os agentes devem considerar.</p><form onSubmit={async e=>{e.preventDefault();if(!contextTitle.trim()||!contextText.trim())return;if(data.mode==='demo'){demoSave({...data,contexts:[{id:crypto.randomUUID(),title:contextTitle,content:contextText,createdAt:new Date().toISOString()},...data.contexts]});setToast('Contexto salvo apenas neste navegador, na demonstração.');setContextTitle('');setContextText('');}else if(await action({action:'context',title:contextTitle,content:contextText},'context')){setContextTitle('');setContextText('');}}}><label>Título<input required maxLength={160} value={contextTitle} onChange={e=>setContextTitle(e.target.value)} placeholder="Ex.: restrições de produção do canal"/></label><label>Contexto<textarea required rows={7} maxLength={20000} value={contextText} onChange={e=>setContextText(e.target.value)} placeholder="O que devemos levar em conta nas próximas pesquisas?"/></label><button className="button primary" disabled={!!busy}><Plus size={16}/>Salvar contexto</button></form></section><section><h2 className="list-title">Contextos & decisões <span className="count-pill">{visibleContexts.length+data.decisions.length}</span></h2>{!visibleContexts.length&&!data.decisions.length&&<Empty icon={<BookOpen size={28}/>} title="A memória começa com uma decisão" description="Salve uma oportunidade ou registre o primeiro contexto. Cada item guarda sua origem."/>}{visibleContexts.map(c=><article className="memory-card" key={c.id}><span className="tag">Contexto do operador</span><h3>{c.title}</h3><p>{c.content}</p><small>{date(c.createdAt)}</small></article>)}{data.decisions.map(d=><article className="memory-card" key={d.id}><span className="tag orange">{d.decision==='approved'?'Selecionado':d.decision==='rejected'?'Descartado':'Anotação'}</span><h3>{data.channels.find(c=>c.id===d.channelId)?.name??'Decisão editorial'}</h3><p>{d.reason}</p><small>{date(d.createdAt)}</small></article>)}</section></div>}
    {view==='scripts'&&<><div className="script-process"><span><Search size={17}/>Pesquisa</span><ArrowRight size={16}/><span><Layers3 size={17}/>Proposta</span><ArrowRight size={16}/><span><FileText size={17}/>Roteiro</span><ArrowRight size={16}/><span><ShieldCheck size={17}/>Revisão factual</span></div>{!data.scripts.length?<Empty icon={<FileText size={32}/>} title="O próximo roteiro começa na pesquisa" description="Selecione uma proposta na anatomia de um canal e peça um primeiro rascunho. Fatos pendentes ficam sinalizados para revisão." action={<button className="button primary" onClick={()=>setView('opportunities')}>Explorar oportunidades <ArrowRight size={16}/></button>}/>:data.scripts.map(s=><article className="panel script-card" key={s.id}><span className="tag orange">Rascunho · revisar antes de produzir</span><h2>{s.title}</h2><pre>{s.content}</pre><button className="button subtle" onClick={()=>exportText(`${s.id}.md`,s.content)}><Download size={16}/>Exportar roteiro</button></article>)}</>}
    {view==='activity'&&<section className="panel"><div className="panel-heading"><Activity size={20}/><h2>Histórico de execução</h2></div>{data.runs.length?data.runs.map(r=><div className="run-row" key={r.id}><span className={`run-status ${r.status}`}><CircleDot size={19}/></span><div><strong>{r.type}</strong><p>{r.message}</p></div><span className="tag">{{queued:'Na fila',running:'Executando',completed:'Concluído',failed:'Falhou'}[r.status]}</span><small>{date(r.startedAt)}</small></div>):<Empty icon={<Activity size={30}/>} title="Nenhuma execução registrada" description="Ao conectar a operação, cada coleta e análise mostrará aqui o resultado e eventuais falhas."/>}</section>}
    {view==='settings'&&<><ProviderSettings authenticated={data.authenticated} supabaseConfigured={!!data.integrations.find(i=>i.id==='supabase')?.configured} environmentProviders={{openai:!!data.integrations.find(i=>i.id==='openai')?.configured,youtube:!!data.integrations.find(i=>i.id==='youtube')?.configured}} onSaved={()=>void refresh()} onMessage={setToast} onRequestLogin={()=>setShowLogin(true)}/><div className="settings-layout"><section className="panel"><div className="panel-heading"><SlidersHorizontal size={20}/><h2>Filtros obrigatórios</h2></div><form onSubmit={async e=>{e.preventDefault();if(data.mode==='demo'){demoSave({...data,settings:draftSettings});setToast('Critérios salvos na demonstração. O monitoramento real continua desligado.');}else await action({action:'settings',settings:draftSettings},'settings');}}><label>Focos adicionais <small>Uma por linha. O radar base já nasce do catálogo faceless; use estes termos apenas para ampliar uma área específica.</small><textarea rows={4} value={draftSettings.queries.join('\n')} onChange={e=>setDraftSettings({...draftSettings,queries:e.target.value.split('\n')})}/></label><div className="form-grid">{[{key:'minViews',label:'Mínimo de visualizações',min:1},{key:'maxVideoAgeHours',label:'Máximo de idade do vídeo (horas)',min:1},{key:'maxChannelVideos',label:'Máximo de vídeos no canal',min:1},{key:'maxChannelAgeDays',label:'Máximo de idade do canal (dias)',min:1}].map(f=><label key={f.key}>{f.label}<input type="number" required min={f.min} value={draftSettings[f.key as keyof Settings] as number} onChange={e=>setDraftSettings({...draftSettings,[f.key]:Number(e.target.value)})}/></label>)}</div><div className="info-strip"><ShieldCheck size={18}/><span>Gates fixos da operação: <strong>country=US</strong> no canal, idioma do vídeo confirmado como <strong>English</strong>, duração mínima de <strong>4 minutos</strong> (long form) e, quando inscritos são públicos, o vídeo precisa superar a própria base do canal. Canais sem evidência suficiente são descartados.</span></div><label>Idiomas de pesquisa <select value={draftSettings.languages.join(',')} onChange={e=>setDraftSettings({...draftSettings,languages:e.target.value.split(',')})}><option value="en">Inglês — mercado da operação</option></select></label><label className="checkbox-label"><input type="checkbox" checked={draftSettings.enabled} onChange={e=>setDraftSettings({...draftSettings,enabled:e.target.checked})}/><span>Habilitar rotina diária<small>Requer conexões prontas e agendamento configurado.</small></span></label><label className="checkbox-label"><input type="checkbox" checked={draftSettings.autoAnalyze} onChange={e=>setDraftSettings({...draftSettings,autoAnalyze:e.target.checked})}/><span>Analisar automaticamente os candidatos aprovados<small>Somente canais que passaram por todos os filtros obrigatórios entram na análise. As referências do PDF servem como contexto comparativo. Até {draftSettings.maxAnalysesPerRun} análises por execução.</small></span></label><button className="button primary" disabled={!!busy}><Check size={17}/>Salvar critérios</button></form></section><div><section className="panel"><div className="panel-heading"><Layers3 size={20}/><h2>Estado da infraestrutura</h2></div>{data.integrations.map(i=><div className="integration" key={i.id}><span className={`integration-icon ${i.id}`}>{i.name[0]}</span><div><strong>{i.name}</strong><p>{i.detail}</p></div><span className={`tag ${i.configured?'green':''}`}>{i.configured?'Configurado':'Pendente'}</span></div>)}<div className="connection-help"><ShieldCheck size={19}/><p>Supabase e acesso privado são configurados na hospedagem. As chaves de operação ficam cifradas no cofre acima.</p></div></section><section className="panel policy-panel"><h3>Dados observados, inferências separadas.</h3><p>O radar usa metadados públicos do YouTube e mantém hipóteses editoriais da IA identificadas como inferências.</p><p>RPM, retenção e CTR de terceiros não são tratados como dados disponíveis quando não foram observados.</p><span className="tag green">Análises editoriais ativas</span></section>{data.mode==='demo'&&<button className="button subtle" onClick={()=>{localStorage.removeItem(STORAGE);void refresh();setToast('Demonstração restaurada.');}}>Restaurar demonstração</button>}</div></div></>}
   </main>
  </div>
  <dialog ref={dialogRef} className="detail-dialog" onCancel={()=>setSelected(null)} onClick={e=>{if(e.target===dialogRef.current)setSelected(null);}}>{selectedLive&&<div className="detail-inner"><div className="detail-header"><div><span className="eyebrow">DOSSIÊ DO CANAL {selectedLive.demo?' / DEMONSTRAÇÃO':''}</span><h2>{selectedLive.name}</h2><p>{selectedLive.lens}</p></div><button className="icon-button" aria-label="Fechar dossiê" onClick={()=>setSelected(null)}><X size={22}/></button></div><div className="detail-tabs">{[['evidence','Evidências'],['anatomy','Anatomia'],['opportunities','5 perspectivas']].map(([id,t])=><button key={id} className={detailTab===id?'active':''} onClick={()=>setDetailTab(id)}>{t}</button>)}</div><div className="detail-body">
   {detailTab==='evidence'&&<><div className="detail-metrics"><div><span>Visualizações</span><strong>{selectedLive.video.views.toLocaleString('pt-BR')}</strong></div><div><span>Idade na observação</span><strong>{age(selectedLive)} horas</strong></div><div><span>Vídeos públicos</span><strong>{selectedLive.videoCount}</strong></div></div><h3>O vídeo observado</h3><p>{selectedLive.video.title}</p><ul className="evidence-list">{selectedLive.evidence.map((s,i)=><li key={i}><Check size={17}/>{s}</li>)}</ul><div className="fact-grid"><div><span>Canal criado</span><strong>{date(selectedLive.createdAt)}</strong></div><div><span>Descoberto pela operação</span><strong>{date(selectedLive.firstSeenAt)}</strong></div><div><span>Publicado</span><strong>{new Date(selectedLive.video.publishedAt).toLocaleString('pt-BR')}</strong></div><div><span>Observação</span><strong>{new Date(selectedLive.observedAt).toLocaleString('pt-BR')}</strong></div></div>{selectedLive.video.url&&<a className="button subtle" href={selectedLive.video.url} target="_blank" rel="noreferrer">Abrir vídeo no YouTube <ExternalLink size={16}/></a>}<div className="info-strip"><AlertCircle size={18}/><span>{selectedLive.demo?'Todos os números deste dossiê são fictícios.':'A observação não prova quando o vídeo cruzou um marco anterior à coleta.'}</span></div></>}
   {detailTab==='anatomy'&&(selectedLive.analysis?<><span className="tag orange">{selectedLive.demo?'Exemplo de análise':'Hipóteses editoriais · ver limitações'}</span><section className="anatomy-section"><h3>01 / O que observamos</h3><p>{selectedLive.analysis.observation}</p></section><section className="anatomy-section highlight"><h3>02 / O mecanismo</h3><p>{selectedLive.analysis.mechanism}</p></section><section className="anatomy-section"><h3>03 / Hipóteses a investigar</h3><ul>{selectedLive.analysis.hypotheses.map(x=><li key={x}>{x}</li>)}</ul></section><section className="anatomy-section"><h3>04 / Lacunas possíveis</h3><ul>{selectedLive.analysis.gaps.map(x=><li key={x}>{x}</li>)}</ul></section><section className="anatomy-section"><h3>Revisão crítica</h3><p>{selectedLive.analysis.review}</p><ul className="limitations">{selectedLive.analysis.limitations.map(x=><li key={x}>{x}</li>)}</ul></section>{selectedLive.analysis.sources.length>0&&<section className="anatomy-section"><h3>Fontes</h3>{selectedLive.analysis.sources.map(s=><a className="source-link" key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.title}<ExternalLink size={13}/></a>)}</section>}<button className="button primary" onClick={()=>setDetailTab('opportunities')}>Explorar cinco perspectivas <ArrowRight size={17}/></button></>:<Empty icon={<ScanLine size={30}/>} title="Este canal ainda não foi analisado" description={selectedLive.demo?'Abra Stone Age Economics para explorar um exemplo completo de anatomia e cinco propostas.':'O coordenador vai investigar a referência, propor cinco caminhos e revisar as diferenças.'} action={<button className="button primary" disabled={!!busy} onClick={()=>selectedLive.demo?open(data.channels.find(c=>!!c.analysis)!):void action({action:'analyze',channelId:selectedLive.id},'analyze')}>{selectedLive.demo?'Ver exemplo completo':busy==='analyze'?'Analisando…':'Investigar canal'}<ArrowRight size={16}/></button>}/>)}
   {detailTab==='opportunities'&&(selectedLive.analysis?<div className="detail-proposals">{selectedLive.analysis.opportunities.map((o,i)=><article className="detail-proposal" key={o.id}><div className="opportunity-top"><span className="big-number">0{i+1}</span><span className="tag">Hipótese</span></div><h3>{o.name}</h3><p>{o.lens}</p><dl><dt>Promessa</dt><dd>{o.promise}</dd><dt>Diferença editorial</dt><dd>{o.difference}</dd><dt>Primeiros episódios</dt><dd><ol>{o.episodes.map(e=><li key={e}>{e}</li>)}</ol></dd><dt>O que testar</dt><dd>{o.test}</dd><dt>Ponto de atenção</dt><dd>{o.risk}</dd></dl><div className="proposal-actions"><button className="button primary small" onClick={()=>remember(selectedLive,o)}><Bookmark size={15}/>Selecionar hipótese</button><button className="button subtle small" disabled={!!busy} onClick={()=>draftScript(selectedLive,o)}><FileText size={15}/>Desenvolver roteiro</button></div></article>)}</div>:<Empty icon={<Layers3 size={30}/>} title="A análise vem primeiro" description="As propostas são geradas depois de investigar o mecanismo e as lacunas da referência."/>)}
  </div><div className="detail-footer"><button className="button subtle small" onClick={()=>exportText(`dossie-${selectedLive.id}.md`,`# ${selectedLive.name}\n\n${selectedLive.demo?'DEMONSTRAÇÃO — dados fictícios\n\n':''}${selectedLive.description}\n\n## Evidências\n${selectedLive.evidence.join('\n')}\n\n## Análise\n${JSON.stringify(selectedLive.analysis??{status:'Não analisado'},null,2)}`)}><Download size={16}/>Exportar dossiê</button><span>Pesquisa → perspectiva → próximo teste</span></div></div>}</dialog>
  <dialog ref={loginRef} className="login-dialog" onCancel={()=>setShowLogin(false)}><div className="login-header"><span className="brand-mark"><Radar size={25}/></span><button className="icon-button" aria-label="Fechar acesso" onClick={()=>setShowLogin(false)}><X size={20}/></button></div><h2>Entre na sua operação.</h2><p>{data.authConfigured?'Use a senha privada configurada para esta plataforma.':'O frontend não confirmou a configuração deste deploy. Tente a senha normalmente: o servidor fará a validação definitiva.'}</p>{!data.authConfigured&&<div className="info-strip"><AlertCircle size={18}/><span>Status do runtime: autenticação não detectada pelo radar. O formulário permanece ativo para mostrar a resposta real do backend.</span></div>}<form onSubmit={async e=>{e.preventDefault();setBusy('login');setLoginError('');try{const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});const body=await r.json();if(!r.ok)throw new Error(body.error??body.message??'Não foi possível entrar.');setPassword('');setShowLogin(false);await refresh(true);}catch(e){setLoginError(e instanceof Error?e.message:'Falha ao entrar.');}finally{setBusy('');}}}><label>Senha da operação<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} autoFocus/></label>{loginError&&<p role="alert" className="error-text">{loginError}</p>}<button className="button primary" disabled={!!busy}>{busy==='login'?'Entrando…':'Entrar'} <ArrowRight size={17}/></button></form></dialog>
  {toast&&<div className="toast" role="status"><CircleDot size={18}/><span>{toast}</span><button className="icon-button" aria-label="Fechar aviso" onClick={()=>setToast('')}><X size={16}/></button></div>}
 </div>;
}
function defaultCopy(){return {...demoData.settings};}
function Empty({icon,title,description,action}:{icon:React.ReactNode;title:string;description:string;action?:React.ReactNode}){return <div className="empty-state"><span className="empty-icon">{icon}</span><h3>{title}</h3><p>{description}</p>{action}</div>;}
