import { z } from 'zod';
import { requireOperator, errorResponse, HttpError } from '@/lib/server/auth';
import { dbConfigured } from '@/lib/server/db';
import { runAiJob } from '@/lib/server/ai-job';
import { runPriorityUniverseDiscovery } from '@/lib/server/universe';

export const runtime='nodejs';
export const maxDuration=300;

const schema=z.object({
  priorityModelIds:z.array(z.string().trim().min(2).max(120)).max(6).optional()
}).strict();

export async function POST(request:Request){
  try{
    requireOperator(request);
    if(!dbConfigured())throw new HttpError('O modo demonstração não executa pesquisas. Configure o banco de dados.',503);
    if(Number(request.headers.get('content-length')??0)>5000)throw new HttpError('Solicitação muito extensa.',413);
    const parsed=schema.safeParse(await request.json());
    if(!parsed.success)throw new HttpError('Confira os modelos selecionados e tente novamente.',400);

    // This discovery uses the YouTube Data API and deterministic qualification.
    // It does not invoke a provider LLM, so Operator-first remains enabled.
    const result=await runAiJob(
      'universe-queue',
      `priority-discovery:${Date.now()}`,
      ()=>runPriorityUniverseDiscovery(parsed.data.priorityModelIds)
    );
    const message=`Universe estratégico: ${result.discovery.candidateChannels} canal(is) candidato(s), ${result.discovery.queuedChannels} novo(s) na fila, ${result.bootstrap.succeeded} importado(s). Escopo: ${result.discovery.searchedModelIds.length} modelo(s) aprovado(s).`;
    return Response.json({message,details:result},{headers:{'Cache-Control':'no-store'}});
  }catch(error){
    return errorResponse(error);
  }
}
