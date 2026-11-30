import 'server-only';

import OpenAI from 'openai';
import { providerSecret } from './providers';
import { HttpError } from './auth';
import { parseNvidiaJsonContent } from '@/lib/nvidia-json';
import { withFactoryInstructions } from '@/lib/production-operating-system';

export const NVIDIA_MODEL_ID='nvidia/nemotron-3.5-lightning-30b-a3b' as const;
const NVIDIA_BASE_URL='https://integrate.api.nvidia.com/v1';

type Options={timeout:number;fallbackModel:string};
type ParseArgs=Parameters<OpenAI['responses']['parse']>[0];
type CreateArgs=Parameters<OpenAI['responses']['create']>[0];

function schemaFrom(args:ParseArgs){
  const format=(args as unknown as {text?:{format?:{type?:string;name?:string;schema?:unknown}}}).text?.format;
  if(format?.type!=='json_schema'||!format.schema)throw new HttpError('A chamada de IA não forneceu um JSON Schema válido.',422);
  return {name:format.name??'structured_result',schema:format.schema};
}

async function openAi(options:Options){
  return new OpenAI({apiKey:await providerSecret('openai'),timeout:options.timeout,maxRetries:0});
}

async function nemotronParse(args:ParseArgs,options:Options){
  const schema=schemaFrom(args);
  const client=new OpenAI({apiKey:await providerSecret('nvidia'),baseURL:NVIDIA_BASE_URL,timeout:options.timeout,maxRetries:0});
  const rawInstructions=withFactoryInstructions(String((args as unknown as {instructions?:string}).instructions??''));
  const rawInput=(args as unknown as {input?:unknown}).input;
  const input=typeof rawInput==='string'?rawInput:JSON.stringify(rawInput??{});
  const requested=Number((args as unknown as {max_output_tokens?:number}).max_output_tokens??6000);
  const result=await client.chat.completions.create({
    model:NVIDIA_MODEL_ID,
    messages:[
      {role:'system',content:rawInstructions+'\nReturn exactly one JSON object and no Markdown or text outside the object.'},
      {role:'user',content:'Schema name: '+schema.name+'\nJSON Schema:\n'+JSON.stringify(schema.schema)+'\nTask:\n'+input}
    ],
    max_tokens:Math.max(1024,Math.min(32768,Math.ceil(requested)+1024)),
    temperature:0.15,
    top_p:0.95,
    stream:false,
    extra_body:{chat_template_kwargs:{enable_thinking:false}}
  } as never);
  const content=result.choices[0]?.message?.content;
  const text=typeof content==='string'?content:'';
  if(!text.trim())throw new HttpError('Nemotron retornou uma resposta vazia.',502);
  const parsed=parseNvidiaJsonContent(text);
  return {output_text:text,output_parsed:parsed,model:NVIDIA_MODEL_ID} as unknown as Awaited<ReturnType<OpenAI['responses']['parse']>>;
}

export function createAIClient(options:Options):OpenAI{
  const responses={
    parse:async(args:ParseArgs)=>{
      try{return await nemotronParse(args,options);}
      catch(primaryError){
        const item=(primaryError??{}) as {status?:number;name?:string};
        console.warn('[ai-provider-fallback]',{primary:'nvidia',secondary:'openai',status:Number(item.status??0),errorType:String(item.name??'provider-error')});
        try{
          const fallback=await openAi(options);
          return await fallback.responses.parse({...args,model:options.fallbackModel} as ParseArgs);
        }catch{
          throw new HttpError('Nemotron falhou e a segunda opção OpenAI também não concluiu a tarefa. Verifique as credenciais e tente novamente.',503);
        }
      }
    },
    create:async(args:CreateArgs)=>{
      // OpenAI web_search is a dedicated capability; use it only for tasks that explicitly require web research.
      const fallback=await openAi(options);
      return fallback.responses.create({...args,model:options.fallbackModel} as CreateArgs);
    }
  };
  return {responses} as unknown as OpenAI;
}
