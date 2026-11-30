'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BrainCircuit, FileUp, Globe2, Layers3, RefreshCw, Search, Sparkles, TrendingUp, UsersRound, Video, X } from 'lucide-react';
import type { UniverseCompetitor, UniverseCompetitorStatus, UniverseImportQueueSummary, UniverseMarketIntelligence, UniversePriorityDiscovery } from '@/lib/types';
import { PRIORITY_CONTENT_MODELS, priorityTextMatchesTerm, type PriorityContentModel } from '@/lib/priority-content-models';
import { isoDurationSeconds, MIN_LONG_FORM_SECONDS } from '@/lib/opportunity-criteria';
import ProductionAutonomyPanel from './production-autonomy-panel';

function compact(value:number|null){
  if(value===null)return '—';
  return new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1}).format(value);
}
function relativeDate(value:string){
  const hours=Math.max(0,Math.floor((Date.now()-Date.parse(value))/3600000));
  if(hours<24)return `${Math.max(1,hours)}h`;
  const days=Math.floor(hours/24);
  return `${days}d`;
}
function priorityModelForCard(competitor:UniverseCompetitor){
  const uploads=competitor.recentUploads.slice(0,10);
  if(uploads.length<3)return null;
  const longFormCount=uploads.filter(video=>isoDurationSeconds(video.duration)>=MIN_LONG_FORM_SECONDS).length;
  if(longFormCount<Math.max(3,Math.ceil(uploads.length*.5)))return null;
  const ranked=PRIORITY_CONTENT_MODELS.map(model=>({
    model,
    hits:uploads.filter(video=>model.matchTerms.some(term=>priorityTextMatchesTerm(video.title,term))).length
  })).sort((a,b)=>b.hits-a.hits||b.model.fitScore-a.model.fitScore);
  const best=ranked[0];
  if(!best||best.hits<Math.max(3,Math.ceil(uploads.length*.5)))return null;
  return best.model;
}

const statusMeta:Record<UniverseCompetitorStatus,{label:string;className:string;rank:number}>={
  'production-reference':{label:'Production Reference',className:'production',rank:8},
  'gap-found':{label:'Gap Found',className:'gap',rank:7},
  'structural-curve':{label:'Structural Curve',className:'structural',rank:6},
  'emerging-curve':{label:'Emerging Curve',className:'emerging',rank:5},
  'pattern':{label:'Pattern',className:'pattern',rank:4},
  'breakout':{label:'Breakout',className:'breakout',rank:3},
  'heating-up':{label:'Heating Up',className:'heating',rank:2},
  'watch':{label:'Watch',className:'watch',rank:1}
};

function extractInputs(text:string){
  const found:string[]=[];
  for(const rawLine of text.split(/\r?\n/)){
    const line=rawLine.trim();
    if(!line)continue;
    const url=line.match(/https?:\/\/(?:www\.)?youtube\.com\/(?:channel\/UC[\w-]+|user\/[\w.-]+|@[\w.-]+)/i)?.[0];
    if(url){found.push(url.replace(/[),;"']+$/,''));continue;}
    const channelId=line.match(/\bUC[\w-]{20,}\b/)?.[0];
    if(channelId){found.push(channelId);continue;}
    const handle=line.match(/(?:^|[\s,;"])@[\w.-]{2,}/)?.[0]?.trim().replace(/^[,;"]+/,'');
    if(handle){found.push(handle);}
  }
  return [...new Set(found)];
}

function CompetitorCard({
  competitor,
  busy,
  operatorBusy,
  onRefresh,
  onAnatomy,
  onIntelligence,
  onOpenDna
}:{
  competitor:UniverseCompetitor;
  busy:string;
  operatorBusy:boolean;
  onRefresh:(ids:string[])=>Promise<boolean|undefined>;
  onAnatomy:(competitor:UniverseCompetitor)=>Promise<void>;
  onIntelligence:(ids:string[])=>Promise<boolean|undefined>;
  onOpenDna:(competitor:UniverseCompetitor)=>void;
}){
  const status=statusMeta[competitor.status];
  const best=competitor.strongestRecentVideo;
  const priorityModel=priorityModelForCard(competitor);
  return <article className={`universe-card status-${status.className}`}>
    <div className="universe-card-head">
      <div className="universe-identity">
        {competitor.avatar?<img src={competitor.avatar} alt="" className="universe-avatar"/>:<span className="universe-avatar placeholder">{competitor.name.slice(0,2).toUpperCase()}</span>}
        <div><h3>{competitor.name}</h3><p>{competitor.handle||competitor.channelId}</p></div>
      </div>
      <span className={`universe-status ${status.className}`}>{status.label}</span>
    </div>

    <div className="universe-meta">
      {priorityModel&&<span className="universe-priority-tag">{priorityModel.fitScore}/10 · {priorityModel.name}</span>}
      <span>{competitor.country||'—'}</span><span>{competitor.language?.toUpperCase()||'LANG —'}</span><span>{competitor.format}</span>
    </div>

    <div className="universe-metrics">
      <div><small>INSCRITOS</small><strong>{compact(competitor.subscribers)}</strong></div>
      <div><small>VÍDEOS</small><strong>{compact(competitor.videoCount)}</strong></div>
      <div><small>MÉDIA RECENTE</small><strong>{compact(competitor.recentAverageViews)}</strong></div>
      <div><small>30 DIAS</small><strong>{competitor.uploadsLast30d}</strong></div>
    </div>

    {best?<a className="universe-best-video" href={best.url} target="_blank" rel="noreferrer">
      {best.thumbnail&&<img src={best.thumbnail} alt=""/>}
      <div><span>MELHOR VÍDEO DA AMOSTRA</span><strong>{best.title}</strong><p>{compact(best.views)} views · {relativeDate(best.publishedAt)}{competitor.breakoutRatio!==null?` · ${competitor.breakoutRatio.toFixed(1)}× inscritos`:''}</p></div>
    </a>:<div className="universe-best-video empty"><Video size={20}/><span>Nenhum upload público carregado nesta rodada.</span></div>}

    <div className="universe-intel-block dna">
      <span>CHANNEL DNA {competitor.dna?'· READY':'· PENDENTE'}</span>
      {competitor.dna&&<p className="universe-dna-summary">{competitor.dna.editorialPromise}</p>}
      <div className="universe-tags">{competitor.dnaTags.length?competitor.dnaTags.slice(0,5).map(tag=><em key={tag}>{tag}</em>):<em>DNA pendente</em>}</div>
      {competitor.sourceCluster&&competitor.sourceCluster!==competitor.cluster&&<small>Origem: {competitor.sourceCluster} → DNA: {competitor.cluster}</small>}
      {competitor.dna&&<small>{competitor.dna.audienceIntent}</small>}
    </div>

    <div className="universe-intel-block signal">
      <span>CURRENT SIGNAL</span>
      {competitor.signalDetails?.[0]?<>
        <strong className="universe-signal-title">{competitor.signalDetails[0].title}</strong>
        <p>{competitor.signalDetails[0].evidence}</p>
      </>:<p>{competitor.signals[0]??'Nenhum sinal anormal sustentado pela amostra recente.'}</p>}
      {(competitor.signalDetails?.length??competitor.signals.length)>1&&<small>+{(competitor.signalDetails?.length??competitor.signals.length)-1} sinal(is) observado(s)</small>}
    </div>

    <div className="universe-intel-block gap">
      <span>GAP</span>
      <p>{competitor.gapSummary??'Gap Engine ainda não executado para este concorrente.'}</p>
    </div>

    <div className="universe-card-actions">
      {competitor.dna&&<button className="button subtle small" onClick={()=>onOpenDna(competitor)}><BrainCircuit size={14}/>Ver DNA</button>}
      <button className="button subtle small" disabled={!!busy||operatorBusy} onClick={()=>void onIntelligence([competitor.id])}><Sparkles size={14}/>{competitor.dna?'Atualizar DNA via Operator':'Gerar DNA via Operator'}</button>
      <button className="button subtle small" disabled={!!busy||operatorBusy} onClick={()=>void onAnatomy(competitor)}><BrainCircuit size={14}/>Anatomia via Operator</button>
      <button className="button subtle small" disabled={!!busy} onClick={()=>void onRefresh([competitor.id])}><RefreshCw size={14}/>Atualizar</button>
      <a className="button subtle small" href={competitor.url} target="_blank" rel="noreferrer">YouTube <ArrowUpRight size={14}/></a>
    </div>
  </article>;
}

type UniverseOperatorKind='universe-dna'|'universe-market'|'channel-study';
type UniverseOperatorFlow={
  kind:UniverseOperatorKind;
  context:Record<string,unknown>;
  prompt:string;
  output:string;
  error:string;
  copied:boolean;
};

function universeOperatorPrompt(kind:UniverseOperatorKind,context:Record<string,unknown>){
  if(kind==='channel-study')return [
    'Você está executando ChatGPT Operator Analysis para a Anatomia de Canal do Competitor Universe.',
    'Use somente evidências públicas coletadas no contexto: identificação e descrição do canal, vídeos de maior alcance, vídeos long-form recentes de menor desempenho, datas, visualizações, duração, métricas, sequências e comentários quando existirem.',
    'Não afirme ter assistido aos vídeos, ouvido áudio, lido roteiros ou inspecionado thumbnails. Não infira CTR, retenção, RPM, receita, originalidade, causalidade ou demanda fora da amostra.',
    'Compare os vídeos de maior alcance com a amostra explicitamente identificada de vídeos long-form recentes de menor desempenho. Separe padrões recorrentes de outliers. Use comentários somente quando estiverem presentes; ausência de comentários não significa ausência de demanda.',
    'Produza três objetos: nicheProfile, anatomy e thumbnailAnalysis.',
    'nicheProfile: primaryNiche, subniche, audienceIntent, coreTopics (3–10), anchorTerms (4–12), excludedAdjacentTopics (0–12), searchQueries (2–5 em INGLÊS, focadas no mesmo nicho/subnicho) e formatSignature.',
    'anatomy: executiveSummary; viralPatterns (3–10); titlePatterns (2–8); topicClusters (2–8); formatPatterns (2–8); commentSignals (0–10); audienceQuestions (0–10); repeatableMechanisms (2–10); oneOffRisks (0–8); contentGaps (0–10); productionNotes (0–10); commentDemand com requestedTopics, repeatedQuestions, confusionPoints, emotionalTriggers e objectionsAndDebates (cada lista 0–10); topicGenome com winningEntities, recurringAngles e curiosityMechanisms (cada lista 0–12), titleTokens (0–16) e underperformingContrasts (0–12); sustainability com score 0–100, classification fragile|emerging|repeatable, rationale, supportingSignals e riskSignals (0–10); sequenceInsights (0–10); weakVideoContrasts (0–10); limitations (1–12).',
    'thumbnailAnalysis: inspected, hitPatterns, weakPatterns, visualContrasts, compositionPatterns, textUsage, recurringSubjects, visualHooks, consistencySignals e limitations. Como o contexto não contém imagens efetivamente inspecionadas, use inspected=false, listas visuais vazias e registre que thumbnails não foram examinadas visualmente.',
    'Explique conclusões em português. Não invente vídeos, métricas, comentários ou padrões. Quando a amostra for pequena ou desigual, reduza a confiança e registre a limitação.',
    'Responda SOMENTE com JSON válido contendo nicheProfile, anatomy e thumbnailAnalysis conforme os campos e limites descritos acima. Sem Markdown ou texto fora do JSON.'
  ].join('\n');
  const instructions=kind==='universe-dna'?[
    'Você está executando ChatGPT Operator Analysis para o Competitor Universe.',
    'Analise somente os metadados públicos fornecidos: descrição, títulos, datas, duração, visualizações, sinais e métricas do snapshot.',
    'Não afirme ter assistido vídeos, ouvido narração ou inspecionado thumbnails. Não infira CTR, retenção, receita, RPM, causalidade ou dados demográficos.',
    'Produza um Channel DNA para cada item de selected. Não descarte canais por discordar do nicho aprovado; descreva com precisão o nicho realmente observado e registre limitações.',
    'primaryNiche e subniche devem ser rótulos curtos, estáveis e em INGLÊS. formatSignature pode ser um rótulo curto em inglês. Os demais textos explicativos devem ser em português.',
    'Use somente campos presentes no schema: channelId, summary, primaryNiche, subniche, audienceIntent, editorialPromise, formatSignature, contentPillars (2–8), recurringEntities (0–10), titlePatterns (2–8), curiosityMechanisms (2–8), emotionalDrivers (0–8), differentiationSignals (0–8), limitations (1–8).',
    'Copie expectedLastMonitoredAt exatamente do contexto para cada item. Não gere timestamps novos.',
    'Responda SOMENTE com JSON válido no formato {"items":[{"expectedLastMonitoredAt":"...","dna":{"channelId":"..."}}]}. Sem Markdown, comentários ou texto fora do JSON.'
  ].join('\n'):[
    'Você está executando ChatGPT Operator Analysis para o Competitor Universe Market Intelligence.',
    'Compare os concorrentes e seus Channel DNA usando somente os metadados e vídeos listados no contexto.',
    'Uma curva representa um mecanismo editorial repetível entre criadores independentes. Não agrupe canais somente por pertencerem ao mesmo tema; diferencie formatos como documentário narrado, timelapse, lista, aula curta e ambiente silencioso.',
    'Cada supportingChannelId deve existir exatamente na lista de channelId fornecida. Não invente canais, IDs, vídeos, views ou evidências.',
    'Classificação de curva e evidência de gaps serão calculadas pelo backend; não inclua campos de classificação. Use de 1 a 8 curvas. Gaps devem apontar curveKey de uma curva que você criou.',
    'Para gaps, targetSpace deve ser uma frase nominal curta em INGLÊS que descreva somente o domínio de conteúdo. targetKeywords deve conter de 3 a 8 expressões nominais específicas em INGLÊS. Evite palavras genéricas isoladas como sea, ocean, space, history, engineering ou project; exija termos específicos do domínio.',
    'targetEvidenceChannelIds só pode conter canal quando títulos fornecidos comprovam o domínio-alvo, não apenas o formato ou uma palavra genérica. Se não houver evidência, use array vazio. Não declare demanda ampla com base em um único exemplo.',
    'Titles e firstTests devem ser em INGLÊS. Tese, mecanismos, rationale, changedVariable, preservedMechanism, riscos e limitations devem ser em português. sampleSaturation descreve somente a amostra fornecida.',
    'Não infira CTR, retenção, receita, RPM, causalidade, popularidade futura ou precisão científica/histórica além do que os metadados sustentam.',
    'Responda SOMENTE com JSON válido no formato {"raw":{"curves":[{"key":"...","name":"...","thesis":"...","mechanismSteps":["..."],"supportingChannelIds":["..."],"clusters":[],"evidence":["..."],"counterEvidence":[],"recurringTitlePatterns":[],"transferableVariables":["..."],"limitations":["..."]}],"gaps":[{"curveKey":"...","title":"...","targetSpace":"...","targetKeywords":["..."],"preservedMechanism":"...","changedVariable":"...","targetEvidenceChannelIds":[],"demandEvidence":[],"sampleSaturation":"low|medium|high|uncertain","rationale":"...","risks":[],"firstTests":["...","...","..."]}],"limitations":["..."]}}. Sem Markdown ou texto fora do JSON.'
  ].join('\n');
  return instructions+'\n\nCONTEXTO JSON (fonte dos dados):\n'+JSON.stringify(context,null,2);
}

export default function CompetitorUniverse({
  competitors,
  priorityModels,
  priorityDiscovery,
  mode,
  busy,
  onImport,
  onRefresh,
  intelligence,
  queue,
  onQueue,
  onPriorityDiscover,
  onOpenDna,
  operatorRequest,
  onOperatorRequestHandled,
  onChannelStudyImported
}:{
  competitors:UniverseCompetitor[];
  priorityModels:PriorityContentModel[];
  priorityDiscovery?:UniversePriorityDiscovery|null;
  mode:'demo'|'live';
  busy:string;
  onImport:(inputs:string[])=>Promise<void>;
  onRefresh:(ids:string[])=>Promise<boolean|undefined>;
  intelligence?:UniverseMarketIntelligence|null;
  queue?:UniverseImportQueueSummary|null;
  onQueue:()=>Promise<boolean|undefined>;
  onPriorityDiscover:(modelIds?:string[])=>Promise<boolean|undefined>;
  onOpenDna:(competitor:UniverseCompetitor)=>void;
  operatorRequest?:{kind:UniverseOperatorKind;ids?:string[];input?:string;requestId:number}|null;
  onOperatorRequestHandled?:()=>void;
  onChannelStudyImported:(studyId:string)=>Promise<void>;
}){
  const [query,setQuery]=useState('');
  const [cluster,setCluster]=useState('Todos');
  const [status,setStatus]=useState('Todos');
  const [priorityFilter,setPriorityFilter]=useState('approved');
  const [showImport,setShowImport]=useState(false);
  const [importText,setImportText]=useState('');
  const [section,setSection]=useState<'competitors'|'curves'|'gaps'>('competitors');
  const [operatorFlow,setOperatorFlow]=useState<UniverseOperatorFlow|null>(null);
  const [operatorBusy,setOperatorBusy]=useState(false);
  const prepareOperatorAnalysis=useCallback(async(kind:UniverseOperatorKind,ids?:string[],input?:string)=>{
    setOperatorBusy(true);
    try{
      const query=new URLSearchParams({kind});
      if(ids?.length)query.set('ids',ids.join(','));
      if(input)query.set('input',input);
      const response=await fetch(`/api/operator-analysis?${query.toString()}`,{cache:'no-store'});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(payload.message??'Não foi possível preparar o contexto do Operator Analysis.');
      const prompt=universeOperatorPrompt(kind,payload as Record<string,unknown>);
      setOperatorFlow({kind,context:payload as Record<string,unknown>,prompt,output:'',error:'',copied:false});
    }catch(error){
      window.alert(error instanceof Error?error.message:'Falha ao preparar Operator Analysis.');
    }finally{setOperatorBusy(false);}
  },[]);

  useEffect(()=>{
    if(!operatorRequest)return;
    void prepareOperatorAnalysis(operatorRequest.kind,operatorRequest.ids,operatorRequest.input);
    onOperatorRequestHandled?.();
  },[operatorRequest,prepareOperatorAnalysis,onOperatorRequestHandled]);

  async function copyOperatorPrompt(){
    if(!operatorFlow)return;
    try{
      await navigator.clipboard.writeText(operatorFlow.prompt);
      setOperatorFlow(current=>current?{...current,copied:true}:current);
    }catch{
      setOperatorFlow(current=>current?{...current,error:'A cópia automática foi bloqueada pelo navegador. Selecione o texto do contexto e copie manualmente.'}:current);
    }
  }

  async function importOperatorResult(){
    if(!operatorFlow)return;
    let parsed:Record<string,unknown>;
    try{
      parsed=JSON.parse(operatorFlow.output) as Record<string,unknown>;
    }catch{
      setOperatorFlow(current=>current?{...current,error:'O resultado não é um JSON válido. Cole somente o objeto JSON solicitado.'}:current);
      return;
    }
    const body=operatorFlow.kind==='universe-dna'
      ?{...parsed,action:'import-universe-dna'}
      :operatorFlow.kind==='universe-market'
        ?{action:'import-universe-market',snapshot:operatorFlow.context.snapshot,raw:parsed.raw}
        :{action:'import-channel-study',contextId:operatorFlow.context.id,expectedCreatedAt:operatorFlow.context.createdAt,nicheProfile:parsed.nicheProfile,anatomy:parsed.anatomy,thumbnailAnalysis:parsed.thumbnailAnalysis};
    setOperatorBusy(true);
    try{
      const response=await fetch('/api/operator-analysis',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.message??'O servidor recusou a importação.');
      setOperatorFlow(null);
      window.alert(result.message??'Operator Analysis importado e validado.');
      if(operatorFlow.kind==='channel-study'){
        const studyId=String((result.study as {id?:string}|undefined)?.id??'');
        if(!studyId)throw new Error('O servidor não retornou o identificador do Channel Study salvo.');
        await onChannelStudyImported(studyId);
      }else{
        await onRefresh([]);
      }
    }catch(error){
      setOperatorFlow(current=>current?{...current,error:error instanceof Error?error.message:'Falha ao importar resultado.'}:current);
    }finally{setOperatorBusy(false);}
  }

  const parsed=useMemo(()=>extractInputs(importText),[importText]);
  const rawEntries=useMemo(()=>importText.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).length,[importText]);
  const duplicateEntries=Math.max(0,rawEntries-parsed.length);
  const modelIdFor=(item:UniverseCompetitor)=>priorityModelForCard(item)?.id??null;
  const strategicCompetitors=useMemo(()=>competitors.filter(item=>!!priorityModelForCard(item)),[competitors]);
  const scopedCompetitors=useMemo(()=>priorityFilter==='all'
    ?competitors
    :priorityFilter==='approved'
      ?strategicCompetitors
      :competitors.filter(item=>modelIdFor(item)===priorityFilter),[competitors,strategicCompetitors,priorityFilter]);
  const clusters=useMemo(()=>[...new Set(scopedCompetitors.map(item=>item.cluster||'A classificar'))].sort(),[scopedCompetitors]);
  const visible=useMemo(()=>scopedCompetitors
    .filter(item=>(cluster==='Todos'||item.cluster===cluster)&&(status==='Todos'||item.status===status)&&(`${item.name} ${item.handle} ${item.cluster} ${item.subniche} ${item.description}`.toLowerCase().includes(query.toLowerCase())))
    .sort((a,b)=>statusMeta[b.status].rank-statusMeta[a.status].rank||(b.breakoutRatio??0)-(a.breakoutRatio??0)),[scopedCompetitors,cluster,status,query]);
  const grouped=useMemo(()=>{
    const map=new Map<string,UniverseCompetitor[]>();
    for(const item of visible){
      const key=item.cluster||'A classificar';
      map.set(key,[...(map.get(key)??[]),item]);
    }
    return [...map.entries()].sort((a,b)=>b[1].length-a[1].length);
  },[visible]);
  const now=Date.now();
  const newVideos24h=strategicCompetitors.reduce((sum,item)=>sum+item.recentUploads.filter(video=>now-Date.parse(video.publishedAt)<=86400000).length,0);
  const signals=strategicCompetitors.filter(item=>item.signals.length>0).length;
  const breakout=strategicCompetitors.filter(item=>item.status==='breakout').length;
  const dnaReady=strategicCompetitors.filter(item=>!!item.dna).length;
  const dnaPending=Math.max(0,strategicCompetitors.length-dnaReady);
  const dnaProgressPct=strategicCompetitors.length?Math.round((dnaReady/strategicCompetitors.length)*100):0;
  const modelCounts=Object.fromEntries((priorityModels.length?priorityModels:PRIORITY_CONTENT_MODELS).map(model=>[
    model.id,
    strategicCompetitors.filter(item=>modelIdFor(item)===model.id).length
  ]));
  const gaps=intelligence?.gaps.length??0;
  const curves=intelligence?.curves.length??0;
  const competitorName=(channelId:string)=>competitors.find(item=>item.channelId===channelId)?.name??channelId;

  return <div className="universe-page">
    <section className="universe-hero">
      <div>
        <span className="eyebrow">COMPETITOR UNIVERSE / MARKET INTELLIGENCE</span>
        <h2>Veja o mercado como um <span>mapa de oportunidades.</span></h2>
        <p>Concorrentes conhecidos são monitorados como evidência de mercado. O objetivo não é copiar canais: é detectar sinais, curvas e lacunas que merecem virar produção.</p>
      </div>
      <div className="universe-hero-actions">
        <button className="button primary" disabled={mode==='demo'||!!busy} onClick={()=>void onPriorityDiscover()}><Search size={16}/>{busy==='universePriorityDiscover'?'Pesquisando…':'Pesquisar modelos aprovados'}</button>
        <button className="button subtle" disabled={mode==='demo'||!!busy||!strategicCompetitors.length} onClick={()=>void onRefresh([])}><RefreshCw size={16}/>{busy==='universeRefresh'?'Atualizando…':'Atualizar escopo'}</button>
        <button className="button subtle" disabled={mode==='demo'||!!busy||operatorBusy||!strategicCompetitors.length||dnaPending===0} onClick={()=>void prepareOperatorAnalysis('universe-dna')}><Sparkles size={16}/>{operatorBusy?'Preparando…':dnaPending===0?'DNA completo':'Operator Analysis · Gerar DNA'}</button>
        <button className="button subtle" disabled={mode==='demo'||!!busy||operatorBusy||dnaReady<2} onClick={()=>void prepareOperatorAnalysis('universe-market')}><Layers3 size={16}/>{operatorBusy?'Preparando…':'Operator Analysis · Extrair curvas'}</button>
        <button className="button subtle" disabled={mode==='demo'||!!busy} onClick={()=>setShowImport(true)}><FileUp size={16}/>Importar manualmente</button>
      </div>
    </section>

    <section className="universe-summary">
      <div><UsersRound size={18}/><span>NO ESCOPO</span><strong>{strategicCompetitors.length}</strong></div>
      <div><Video size={18}/><span>NOVOS VÍDEOS 24H</span><strong>{newVideos24h}</strong></div>
      <div><Sparkles size={18}/><span>COM SINAL</span><strong>{signals}</strong></div>
      <div><TrendingUp size={18}/><span>BREAKOUT</span><strong>{breakout}</strong></div>
      <div><BrainCircuit size={18}/><span>DNA PRONTO</span><strong>{dnaReady}</strong></div>
      <div><Layers3 size={18}/><span>GAPS REGISTRADOS</span><strong>{gaps}</strong></div>
    </section>

    <section className="universe-priority-scope">
      <div className="universe-priority-head">
        <div>
          <span className="eyebrow">ESCOPO ESTRATÉGICO / 9–10 DE FIT</span>
          <h3>O Universe agora pesquisa apenas os modelos que aprovamos.</h3>
          <p>{strategicCompetitors.length} canal(is) no escopo · {competitors.length-strategicCompetitors.length} legado(s) fora do escopo automático.{priorityDiscovery?' Última busca registrada.':''}</p>
        </div>
        <button className="button primary small" disabled={mode==='demo'||!!busy} onClick={()=>void onPriorityDiscover()}>
          <Search size={15}/>{busy==='universePriorityDiscover'?'Pesquisando 6 modelos…':'Pesquisar 6 modelos'}
        </button>
      </div>
      <div className="universe-priority-models">
        {(priorityModels.length?priorityModels:PRIORITY_CONTENT_MODELS).map(model=><button key={model.id} className={priorityFilter===model.id?'active':''} onClick={()=>{setPriorityFilter(priorityFilter===model.id?'approved':model.id);setCluster('Todos');}}>
          <span>{model.fitScore}/10 · {model.tier==='core'?'CORE':'EXPANSÃO'}</span>
          <strong>{model.name}</strong>
          <small>{modelCounts[model.id]??0} canal(is)</small>
        </button>)}
      </div>
      {priorityDiscovery&&<div className="universe-priority-last">
        <span><strong>{priorityDiscovery.candidateChannels}</strong> candidatos</span>
        <span><strong>{priorityDiscovery.queuedChannels}</strong> novos na fila</span>
        <span><strong>{priorityDiscovery.importedChannels??0}</strong> importados</span>
        <span><strong>{priorityDiscovery.searchedQueries}</strong> buscas YouTube</span>
      </div>}
    </section>

    {strategicCompetitors.length>0&&<section className="universe-bootstrap">
      <div className="universe-bootstrap-head">
        <div>
          <span className="eyebrow">CHANNEL DNA / ESCOPO APROVADO</span>
          <h3>{dnaReady} de {strategicCompetitors.length} concorrentes com DNA persistido</h3>
          <p>{dnaPending} pendente(s) · lotes de até 5 · gaps em investigação + cobertura de clusters + sinais fortes</p>
        </div>
        <button className="button primary small" disabled={mode==='demo'||!!busy||operatorBusy||dnaPending===0} onClick={()=>void prepareOperatorAnalysis('universe-dna')}>
          <Sparkles size={15}/>{operatorBusy?'Preparando…':dnaPending===0?'DNA concluído':'Operator Analysis · Gerar próximo lote'}
        </button>
      </div>
      <div className="universe-bootstrap-bar"><span style={{width:`${dnaProgressPct}%`}}/></div>
      <small>{dnaProgressPct}% concluído. Canais já analisados não entram novamente nos lotes automáticos; “Atualizar DNA” continua disponível individualmente.</small>
    </section>}

    {queue&&queue.total>0&&<section className="universe-bootstrap">
      <div className="universe-bootstrap-head">
        <div>
          <span className="eyebrow">BOOTSTRAP DO UNIVERSE</span>
          <h3>{queue.resolved} de {queue.total} entradas resolvidas</h3>
          <p>{queue.completed} concorrentes válidos · {queue.terminalFailed} inválidos terminais · {queue.pending} pendentes · {queue.processing} em processamento · {queue.retryable} elegíveis para retry</p>
        </div>
        <button className="button primary small" disabled={mode==='demo'||!!busy||(queue.pending===0&&queue.retryable===0)} onClick={()=>void onQueue()}>
          <RefreshCw size={15}/>{busy==='universeQueue'?'Processando lote…':'Processar próximo lote'}
        </button>
      </div>
      <div className="universe-bootstrap-bar"><span style={{width:`${queue.progressPct}%`}}/></div>
      <small>{queue.progressPct}% resolvido. Falhas terminais ficam separadas dos concorrentes válidos e não entram novamente em retry.</small>
    </section>}

    <div className="universe-tabs">
      <button className={section==='competitors'?'active':''} onClick={()=>setSection('competitors')}>Competitors <span>{strategicCompetitors.length}</span></button>
      <button className={section==='curves'?'active':''} onClick={()=>setSection('curves')}>Curves <span>{curves}</span></button>
      <button className={section==='gaps'?'active':''} onClick={()=>setSection('gaps')}>Gaps <span>{gaps}</span></button>
    </div>

    {section==='competitors'&&<>
    <div className="universe-filterbar">
      <label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar concorrente, nicho, formato…"/></label>
      <select value={priorityFilter} onChange={e=>{setPriorityFilter(e.target.value);setCluster('Todos');}}>
        <option value="approved">Escopo aprovado</option>
        {(priorityModels.length?priorityModels:PRIORITY_CONTENT_MODELS).map(model=><option key={model.id} value={model.id}>{model.fitScore}/10 · {model.name}</option>)}
        <option value="all">Todos + legado</option>
      </select>
      <select value={cluster} onChange={e=>setCluster(e.target.value)}><option>Todos</option>{clusters.map(item=><option key={item}>{item}</option>)}</select>
      <select value={status} onChange={e=>setStatus(e.target.value)}><option>Todos</option>{Object.entries(statusMeta).map(([key,value])=><option value={key} key={key}>{value.label}</option>)}</select>
      <span>{visible.length} de {scopedCompetitors.length}</span>
    </div>

    {!strategicCompetitors.length&&priorityFilter!=='all'?<section className="universe-empty">
      <Globe2 size={32}/><h3>O escopo aprovado ainda não tem canais.</h3><p>Use “Pesquisar modelos aprovados”. O Universe buscará long-form em inglês dentro dos seis territórios 9/10 e 10/10 e colocará os melhores canais na fila automaticamente.</p>
      <button className="button primary" disabled={mode==='demo'||!!busy} onClick={()=>void onPriorityDiscover()}><Search size={16}/>Pesquisar modelos aprovados</button>
    </section>:!scopedCompetitors.length?<section className="universe-empty">
      <Globe2 size={32}/><h3>Seu Competitor Universe está vazio.</h3><p>Importe URLs, @handles ou channelIds para inspeção manual.</p>
      <button className="button primary" disabled={mode==='demo'} onClick={()=>setShowImport(true)}><FileUp size={16}/>Importar primeiros canais</button>
    </section>:grouped.map(([name,items])=><section className="universe-cluster" key={name}>
      <div className="universe-cluster-head">
        <div><span className="eyebrow">CLUSTER</span><h2>{name}</h2></div>
        <p>{items.length} canal(is) · {items.filter(item=>item.signals.length).length} com sinal · {items.filter(item=>item.status==='breakout').length} breakout</p>
      </div>
      <div className="universe-grid">{items.map(item=><CompetitorCard key={item.id} competitor={item} busy={busy} operatorBusy={operatorBusy} onRefresh={onRefresh} onAnatomy={async(competitor)=>{await prepareOperatorAnalysis('channel-study',undefined,competitor.url);}} onIntelligence={async(ids)=>{await prepareOperatorAnalysis('universe-dna',ids);return true;}} onOpenDna={onOpenDna}/>)}</div>
    </section>)}

    </>}

    {section==='curves'&&<section className="universe-derived-view">
      <div className="section-heading"><div><h2>Curvas detectadas <span className="count-pill">{curves}</span></h2><p>Mecanismos repetíveis comparados entre criadores independentes. A classificação é recalculada pelo backend, não pela IA.</p></div></div>
      {!intelligence?.curves.length?<div className="universe-empty"><Layers3 size={30}/><h3>Nenhuma curva extraída ainda.</h3><p>Gere Channel DNA em pelo menos dois concorrentes e execute “Extrair curvas”. Curvas com 3+ criadores independentes podem atingir classificação estrutural.</p></div>:<div className="universe-market-grid">{intelligence.curves.map(curve=><article className="universe-curve-card" key={curve.id}>
        <div className="universe-derived-head"><span className={`universe-status ${curve.classification==='structural'?'structural':curve.classification==='emerging'?'emerging':'watch'}`}>{curve.classification}</span><strong>{curve.independentCreators} criador(es)</strong></div>
        <h3>{curve.name}</h3>
        <p>{curve.thesis}</p>
        <div className="universe-derived-block"><span>MECANISMO</span><ol>{curve.mechanismSteps.map(step=><li key={step}>{step}</li>)}</ol></div>
        <div className="universe-derived-block"><span>EVIDÊNCIA</span><p>{curve.supportingChannelIds.map(competitorName).join(' · ')}</p>{curve.evidence.slice(0,3).map(item=><small key={item}>{item}</small>)}</div>
        <div className="universe-tags">{curve.clusters.map(item=><em key={item}>{item}</em>)}</div>
        <div className="universe-derived-block"><span>VARIÁVEIS TRANSFERÍVEIS</span><p>{curve.transferableVariables.join(' · ')}</p></div>
      </article>)}</div>}
      {intelligence?.limitations?.length?<div className="info-strip"><Globe2 size={18}/><span>{intelligence.limitations[0]}</span></div>:null}
    </section>}

    {section==='gaps'&&<section className="universe-derived-view">
      <div className="section-heading"><div><h2>Gaps derivados <span className="count-pill">{gaps}</span></h2><p>Transferências que preservam uma curva observada e mudam uma variável. Sem evidência no target, o status permanece hypothesis.</p></div></div>
      {!intelligence?.gaps.length?<div className="universe-empty"><Sparkles size={30}/><h3>Nenhum gap derivado ainda.</h3><p>Os gaps aparecem depois que o Universe encontra curvas comparáveis e existe base suficiente para testar transferências sem confundir criatividade com demanda.</p></div>:<div className="universe-market-grid">{intelligence.gaps.map(gap=>{
        const curve=intelligence.curves.find(item=>item.id===gap.curveId);
        return <article className="universe-gap-card" key={gap.id}>
          <div className="universe-derived-head"><span className={`tag ${gap.demandStatus==='observed'?'green':gap.demandStatus==='partial'?'blue':'orange'}`}>{gap.demandStatus}</span><strong>Saturação da amostra: {gap.sampleSaturation}</strong></div>
          <span className="eyebrow">FROM {curve?.name??'CURVE'}</span>
          <h3>{gap.title}</h3>
          <p>{gap.rationale}</p>
          <dl><dt>Preserva</dt><dd>{gap.preservedMechanism}</dd><dt>Muda</dt><dd>{gap.changedVariable}</dd><dt>Target</dt><dd>{gap.targetSpace}</dd></dl>
          {gap.demandEvidence.length>0&&<div className="universe-derived-block"><span>EVIDÊNCIA DO TARGET</span>{gap.demandEvidence.slice(0,4).map(item=><small key={item}>{item}</small>)}</div>}
          <div className="universe-derived-block tests"><span>PRIMEIROS TESTES</span><ol>{gap.firstTests.map(title=><li key={title}>{title}</li>)}</ol></div>
          {gap.risks.length>0&&<div className="universe-derived-block"><span>RISCOS</span><p>{gap.risks.slice(0,3).join(' · ')}</p></div>}
          <ProductionAutonomyPanel subjectType="universe-gap" subjectId={gap.id} mode={mode}/>
        </article>;
      })}</div>}
    </section>}


    {operatorFlow&&<div className="universe-import-overlay" role="presentation">
      <section className="universe-import-panel universe-operator-panel">
        <button className="universe-import-close" onClick={()=>setOperatorFlow(null)} aria-label="Fechar"><X size={18}/></button>
        <span className="eyebrow">CHATGPT OPERATOR ANALYSIS</span>
        <h2>{operatorFlow.kind==='universe-dna'?'Channel DNA · análise assistida':operatorFlow.kind==='universe-market'?'Market Intelligence · curvas e gaps':'Anatomia de Canal · análise assistida'}</h2>
        <p>{operatorFlow.kind==='universe-dna'?'Copie as instruções e os dados do lote, execute a análise no ChatGPT e cole abaixo o JSON retornado. O snapshot será validado antes de salvar cada DNA.':operatorFlow.kind==='universe-market'?'Copie o contexto dos concorrentes e das DNAs. Depois de analisar curvas e gaps no ChatGPT, cole o objeto raw abaixo. O servidor recalcula classificações e revalida evidências contra o snapshot.':'Copie as evidências públicas coletadas do canal, execute a análise no ChatGPT e cole o JSON com nicheProfile, anatomy e thumbnailAnalysis. A coleta será validada antes de salvar o estudo.'}</p>
        <div className="universe-operator-actions">
          <button className="button primary" onClick={()=>void copyOperatorPrompt()}><FileUp size={15}/>{operatorFlow.copied?'Contexto copiado':'Copiar instruções + contexto'}</button>
          <span>{operatorFlow.kind==='universe-dna'?`${Array.isArray(operatorFlow.context.selected)?operatorFlow.context.selected.length:0} canal(is) neste lote`:operatorFlow.kind==='universe-market'?`${Array.isArray(operatorFlow.context.competitors)?operatorFlow.context.competitors.length:0} concorrentes no snapshot`:'Evidência pública coletada'}</span>
        </div>
        <label className="universe-operator-label">INSTRUÇÕES E CONTEXTO PARA O CHATGPT<textarea readOnly value={operatorFlow.prompt}/></label>
        <label className="universe-operator-label">RESULTADO JSON DO OPERATOR ANALYSIS<textarea value={operatorFlow.output} onChange={event=>setOperatorFlow(current=>current?{...current,output:event.target.value,error:''}:current)} placeholder={operatorFlow.kind==='universe-dna'?'Cole aqui {"items":[{"expectedLastMonitoredAt":"...","dna":{...}}]}':operatorFlow.kind==='universe-market'?'Cole aqui {"raw":{"curves":[...],"gaps":[...],"limitations":[]}}':'Cole aqui {"nicheProfile":{...},"anatomy":{...},"thumbnailAnalysis":{...}}'}/></label>
        {operatorFlow.error&&<p className="universe-operator-error">{operatorFlow.error}</p>}
        <div className="universe-import-actions">
          <button className="button subtle" onClick={()=>setOperatorFlow(null)}>Fechar</button>
          <button className="button primary" disabled={operatorBusy||!operatorFlow.output.trim()} onClick={()=>void importOperatorResult()}>{operatorBusy?'Validando…':'Importar resultado validado'}</button>
        </div>
      </section>
    </div>}

    {showImport&&<div className="universe-import-overlay" role="presentation">
      <section className="universe-import-panel">
        <button className="universe-import-close" onClick={()=>setShowImport(false)} aria-label="Fechar"><X size={18}/></button>
        <span className="eyebrow">IMPORT COMPETITORS</span>
        <h2>Construa seu universo conhecido.</h2>
        <p>Cole uma lista ou carregue um ou vários arquivos CSV/TXT. Duplicados são removidos antes da importação. Nesta fase aceitamos URL com <strong>@handle</strong>, URL <strong>/channel/UC…</strong>, <strong>@handle</strong> ou <strong>channelId</strong>. Nomes soltos não gastam search.list: ficam de fora até serem identificados.</p>
        <textarea value={importText} onChange={e=>setImportText(e.target.value)} placeholder={"https://youtube.com/@channel-one\n@channel-two\nUCxxxxxxxxxxxxxxxxxxxxxx"}/>
        <div className="universe-import-file">
          <label className="button subtle"><FileUp size={15}/>Carregar CSV/TXT<input type="file" multiple accept=".csv,.txt,text/csv,text/plain" onChange={async e=>{
            const files=[...(e.target.files??[])];
            if(!files.length)return;
            const chunks=await Promise.all(files.map(file=>file.text()));
            setImportText(prev=>[prev,...chunks].filter(Boolean).join('\n'));
            e.currentTarget.value='';
          }}/></label>
          <span>{rawEntries} entrada(s) · {parsed.length} único(s){duplicateEntries>0?` · ${duplicateEntries} duplicada(s)`:''}</span>
        </div>
        <div className="universe-import-actions">
          <button className="button subtle" onClick={()=>setShowImport(false)}>Cancelar</button>
          <button className="button primary" disabled={!parsed.length||!!busy} onClick={async()=>{await onImport(parsed);setShowImport(false);setImportText('');}}><FileUp size={15}/>{busy==='universeImport'?'Importando…':`Importar ${parsed.length}`}</button>
        </div>
      </section>
    </div>}
  </div>;
}
