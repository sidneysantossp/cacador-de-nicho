import type { UniverseCompetitor, UniverseGap, UniverseMarketIntelligence } from './types';
import {
  resolveUniverseGapEvidence,
  selectUniverseMissionOpportunities,
  universeCurveClassification,
  universeGapDemandStatus,
  universeKey
} from './universe-market';

function marketGapIdentityKeys(gap:Pick<UniverseGap,'title'|'targetSpace'>){
  return [...new Set([universeKey(gap.targetSpace),universeKey(gap.title)])];
}

export function preserveUniverseMarketContinuity(
  current:UniverseMarketIntelligence,
  previousReports:Array<UniverseMarketIntelligence|null|undefined>,
  competitors:UniverseCompetitor[],
  maxCarried=5
):UniverseMarketIntelligence{
  const withDna=competitors.filter(item=>!!item.dna);
  const validIds=new Set(withDna.map(item=>item.channelId));
  const curves=[...current.curves];
  const gaps=[...current.gaps];
  const seenGapKeys=new Set(gaps.flatMap(marketGapIdentityKeys));
  const sourceIds=new Set(current.sourceCompetitorIds);
  let carried=0;

  for(const previous of previousReports){
    if(!previous||carried>=maxCarried)continue;
    for(const opportunity of selectUniverseMissionOpportunities(previous,10)){
      if(carried>=maxCarried)break;
      const priorGap=previous.gaps.find(item=>item.id===opportunity.gapId);
      const priorCurve=previous.curves.find(item=>item.id===opportunity.curveId);
      if(!priorGap||!priorCurve)continue;
      const identityKeys=marketGapIdentityKeys(priorGap);
      if(identityKeys.some(key=>seenGapKeys.has(key)))continue;

      const support=[...new Set(priorCurve.supportingChannelIds.filter(id=>validIds.has(id)))];
      let curve=curves.find(item=>item.id===priorCurve.id);
      if(curve){
        if(curve.classification!=='structural')continue;
      }else{
        const classification=universeCurveClassification(support);
        if(classification!=='structural')continue;
        curve={...priorCurve,supportingChannelIds:support,independentCreators:new Set(support).size,classification};
        curves.push(curve);
      }

      const resolved=resolveUniverseGapEvidence(withDna,priorGap,priorGap.targetEvidenceChannelIds);
      const demandStatus=universeGapDemandStatus(curve.classification,resolved.channelIds);
      if(demandStatus==='hypothesis'||priorGap.sampleSaturation==='high')continue;

      gaps.push({
        ...priorGap,
        curveId:curve.id,
        demandStatus,
        targetEvidenceChannelIds:resolved.channelIds,
        demandEvidence:[
          `Continuidade do Market: hipótese acionável de ${previous.generatedAt} revalidada contra o Universe atual.`,
          ...resolved.evidence,
          ...priorGap.demandEvidence.filter(item=>!item.startsWith('Continuidade do Market:'))
        ].slice(0,8)
      });
      for(const key of identityKeys)seenGapKeys.add(key);
      carried++;
      for(const id of [...support,...resolved.channelIds])sourceIds.add(id);
    }
  }

  return {
    ...current,
    sourceCompetitorIds:[...sourceIds],
    curves,
    gaps,
    limitations:[
      ...current.limitations,
      ...(carried?[`${carried} gap(s) acionável(is) anterior(es) foram mantidos somente após revalidação determinística.`]:[])
    ]
  };
}


export function revalidateUniverseMarketEvidenceReport(
  current:UniverseMarketIntelligence,
  competitors:UniverseCompetitor[],
  revalidatedAt=new Date().toISOString()
):UniverseMarketIntelligence{
  const withDna=competitors.filter(item=>!!item.dna);
  const curveById=new Map(current.curves.map(curve=>[curve.id,curve]));
  const sourceIds=new Set(current.sourceCompetitorIds);

  const gaps=current.gaps.map(gap=>{
    const curve=curveById.get(gap.curveId);
    if(!curve)return gap;
    const resolved=resolveUniverseGapEvidence(withDna,gap,gap.targetEvidenceChannelIds);
    const demandStatus=universeGapDemandStatus(curve.classification,resolved.channelIds);
    resolved.channelIds.forEach(id=>sourceIds.add(id));
    const preserved=gap.demandEvidence.filter(item=>
      !item.startsWith('Revalidação determinística do Market:')&&
      !item.startsWith('Sugestão da IA validada em ')&&
      !item.startsWith('Corroboração do backend em ')
    );
    const demandEvidence=[
      `Revalidação determinística do Market: ${withDna.length} Channel DNAs verificados em ${revalidatedAt}.`,
      ...resolved.evidence,
      ...preserved
    ].filter((item,index,array)=>array.indexOf(item)===index).slice(0,8);
    return {
      ...gap,
      demandStatus,
      targetEvidenceChannelIds:resolved.channelIds,
      demandEvidence
    };
  });

  const limitation=`Target evidence dos gaps foi revalidada deterministicamente contra ${withDna.length} canais com Channel DNA; nenhuma nova curva foi gerada nesta etapa.`;
  return {
    ...current,
    evidenceRevalidatedAt:revalidatedAt,
    evidenceDnaCount:withDna.length,
    dnaCount:withDna.length,
    sourceCompetitorIds:[...sourceIds],
    gaps,
    limitations:[
      ...current.limitations.filter(item=>!item.startsWith('Target evidence dos gaps foi revalidada deterministicamente contra ')),
      limitation
    ]
  };
}
