'use client';
import { useEffect, useState } from 'react';
import {
  BrainCircuit, Check, Cloud, ExternalLink, Film, HardDrive,
  Image as ImageIcon, Images, KeyRound, Mic2, Play, ShieldCheck, Trash2
} from 'lucide-react';
import { modelOptions as fallbackModels } from '@/lib/models';
import { defaultSettings } from '@/lib/types';

type Provider='nvidia'|'openai'|'youtube'|'elevenlabs'|'voiceapi'|'algrow'|'googleai'|'pexels'|'pixabay'|'unsplash'|'vecteezy'|'r2';
type Status={
 provider:Provider;configured:boolean;source:'vault'|'local-encrypted-db'|'environment'|null;last4:string|null;
 baseUrl?:string;authMode?:'xi-api-key'|'bearer';
};
type Model={id:string;name:string;description:string};
type NexLevStatus={configured:boolean;status:'connected'|'needs-reauth'|'disconnected';toolCount:number;scopes?:string[];lastValidatedAt?:string;error?:string};
type Payload={providers:Status[];models:readonly Model[];selection:{analysisModel:string;scriptModel:string};message?:string};

export default function ProviderSettings({
  authenticated,supabaseConfigured,environmentProviders,onSaved,onMessage,onRequestLogin
}:{
  authenticated:boolean;
  supabaseConfigured:boolean;
  environmentProviders:{openai:boolean;youtube:boolean};
  onSaved:()=>void;
  onMessage:(message:string)=>void;
  onRequestLogin:()=>void;
}){
 const [providers,setProviders]=useState<Status[]>(()=>
   ['nvidia','openai','youtube','elevenlabs','voiceapi','algrow','googleai','pexels','pixabay','unsplash','vecteezy','r2'].map(provider=>{
     const env=provider==='openai'?environmentProviders.openai:provider==='youtube'?environmentProviders.youtube:false;
     return {provider:provider as Provider,configured:env,source:env?'environment':null,last4:null};
   })
 );
 const [models,setModels]=useState<readonly Model[]>(fallbackModels);
 const [analysisModel,setAnalysisModel]=useState(defaultSettings.analysisModel);
 const [scriptModel,setScriptModel]=useState(defaultSettings.scriptModel);
 const [nvidiaKey,setNvidiaKey]=useState('');
 const [openaiKey,setOpenaiKey]=useState('');
 const [youtubeKey,setYoutubeKey]=useState('');
 const [elevenlabsKey,setElevenlabsKey]=useState('');
 const [voiceApiBaseUrl,setVoiceApiBaseUrl]=useState('');
 const [voiceApiKey,setVoiceApiKey]=useState('');
 const [voiceApiAuthMode,setVoiceApiAuthMode]=useState<'xi-api-key'|'bearer'>('xi-api-key');
 const [algrowKey,setAlgrowKey]=useState('');
 const [googleAiKey,setGoogleAiKey]=useState('');
 const [pexelsKey,setPexelsKey]=useState('');
 const [pixabayKey,setPixabayKey]=useState('');
 const [unsplashKey,setUnsplashKey]=useState('');
 const [vecteezyAccountId,setVecteezyAccountId]=useState('');
 const [vecteezySecretKey,setVecteezySecretKey]=useState('');
 const [r2AccountId,setR2AccountId]=useState('');
 const [r2AccessKeyId,setR2AccessKeyId]=useState('');
 const [r2SecretAccessKey,setR2SecretAccessKey]=useState('');
 const [r2Bucket,setR2Bucket]=useState('cacadores-media');
 const [r2PublicUrl,setR2PublicUrl]=useState('');
 const [busy,setBusy]=useState('');
 const [nexlev,setNexlev]=useState<NexLevStatus>({configured:false,status:'disconnected',toolCount:0});

 async function load(){
   if(!authenticated||!supabaseConfigured)return;
   try{
     const [providerResponse,nexlevResponse]=await Promise.all([
       fetch('/api/provider-settings',{cache:'no-store'}),
       fetch('/api/nexlev-connection',{cache:'no-store'})
     ]);
     const body=await providerResponse.json();
     if(!providerResponse.ok)throw new Error(body.message??'Não foi possível abrir o cofre.');
     apply(body);
     const nexlevBody=await nexlevResponse.json().catch(()=>({}));
     if(nexlevResponse.ok&&nexlevBody.connection)setNexlev(nexlevBody.connection);
   }catch(error){onMessage(error instanceof Error?error.message:'Não foi possível abrir o cofre.');}
 }
 useEffect(()=>{void load();},[authenticated,supabaseConfigured]);

 async function sendNexLev(action:'validate'|'disconnect'){
   setBusy('nexlev-'+action);
   try{
     const response=await fetch('/api/nexlev-connection',{
       method:'POST',
       headers:{'Content-Type':'application/json'},
       body:JSON.stringify({action})
     });
     const result=await response.json();
     if(!response.ok)throw new Error(result.message??'Não foi possível atualizar o NexLev.');
     setNexlev(result.connection);onMessage(result.message);onSaved();return true;
   }catch(error){
     onMessage(error instanceof Error?error.message:'Não foi possível atualizar o NexLev.');
     return false;
   }finally{setBusy('');}
 }
 function apply(body:Payload){
   setProviders(body.providers);
   const voiceApi=body.providers.find(item=>item.provider==='voiceapi');
   if(voiceApi?.baseUrl)setVoiceApiBaseUrl(voiceApi.baseUrl);
   if(voiceApi?.authMode)setVoiceApiAuthMode(voiceApi.authMode);
   setModels(body.models);
   setAnalysisModel(body.selection.analysisModel);
   setScriptModel(body.selection.scriptModel);
 }
 async function send(body:Record<string,unknown>,key:string){
   setBusy(key);
   try{
     const response=await fetch('/api/provider-settings',{
       method:'POST',
       headers:{'Content-Type':'application/json'},
       body:JSON.stringify(body)
     });
     const result=await response.json();
     if(!response.ok)throw new Error(result.message??'Não foi possível salvar a configuração.');
     apply(result);onMessage(result.message);onSaved();return true;
   }catch(error){
     onMessage(error instanceof Error?error.message:'Não foi possível salvar a configuração.');
     return false;
   }finally{setBusy('');}
 }

 const ready=authenticated&&supabaseConfigured;
 const status=(provider:Provider)=>providers.find(x=>x.provider===provider)??{provider,configured:false,source:null,last4:null};
 const nvidia=status('nvidia'),openai=status('openai'),youtube=status('youtube'),elevenlabs=status('elevenlabs'),voiceapi=status('voiceapi'),algrow=status('algrow'),googleai=status('googleai');
 const pexels=status('pexels'),pixabay=status('pixabay'),unsplash=status('unsplash');
 const vecteezy=status('vecteezy'),r2=status('r2');

 return <section className="provider-section">
  <div className="settings-section-head">
   <div><span className="eyebrow">CREDENCIAIS & MODELOS</span><h2>Central de inteligência</h2><p>Conecte inteligência, distribuição, bancos de mídia e o storage proprietário da operação.</p></div>
   <span className={`vault-state ${ready?'ready':''}`}><ShieldCheck size={16}/>{ready?'Cofre disponível':'Cofre aguardando acesso'}</span>
  </div>

  {!ready&&<div className="config-gate"><KeyRound size={19}/><div><strong>{authenticated?'Supabase ainda não configurado':'Entre na operação para configurar'}</strong><p>{authenticated?'A base privada precisa estar ativa antes de receber chaves.':'O campo NVIDIA está logo abaixo. Entre na operação para liberar a inserção e salvar a chave com segurança.'}</p></div>{!authenticated&&<button className="button primary small" onClick={onRequestLogin}>Entrar e liberar campos</button>}</div>}

  {ready&&<div className="config-gate"><KeyRound size={19}/><div><strong>Migração segura de credenciais legadas</strong><p>Transfere as credenciais do Vault legado diretamente para o cofre local criptografado. Nenhuma chave passa pelo navegador.</p></div><button className="button primary small" disabled={Boolean(busy)} onClick={()=>void send({action:'migrateLegacy'},'migrate-legacy')}>{busy==='migrate-legacy'?'Migrando…':'Migrar credenciais legadas'}</button></div>}

  <div className="provider-grid">
   <CredentialCard provider="nvidia" title="NVIDIA Nemotron · modelo principal" description="PRIORIDADE 1 — modelo principal para análise, estratégia, audiência e roteiros. OpenAI é acionada somente como contingência automática." status={nvidia} value={nvidiaKey} onChange={setNvidiaKey} disabled={!ready} busy={busy} icon={<BrainCircuit size={20}/>} placeholder="nvapi-…" onSave={async()=>{if(await send({action:'saveSecret',provider:'nvidia',key:nvidiaKey},'nvidia-save'))setNvidiaKey('');}} onTest={()=>void send({action:'test',provider:'nvidia'},'nvidia-test')} onRemove={()=>void send({action:'removeSecret',provider:'nvidia'},'nvidia-remove')}/>
   <CredentialCard provider="openai" title="OpenAI API · segunda opção" description="PRIORIDADE 2 — fallback automático se o Nemotron falhar. O recurso específico de pesquisa web permanece disponível." status={openai} value={openaiKey} onChange={setOpenaiKey} disabled={!ready} busy={busy} icon={<BrainCircuit size={20}/>} placeholder="sk-…" onSave={async()=>{if(await send({action:'saveSecret',provider:'openai',key:openaiKey},'openai-save'))setOpenaiKey('');}} onTest={()=>void send({action:'test',provider:'openai'},'openai-test')} onRemove={()=>void send({action:'removeSecret',provider:'openai'},'openai-remove')}/>
   <NexLevCard
     status={nexlev}
     disabled={!ready}
     busy={busy}
     onConnect={()=>{window.location.href='/api/nexlev-oauth/start';}}
     onValidate={()=>void sendNexLev('validate')}
     onDisconnect={()=>void sendNexLev('disconnect')}
   />
   <CredentialCard provider="youtube" title="YouTube Data API" description="Descoberta e estatísticas públicas dos canais." status={youtube} value={youtubeKey} onChange={setYoutubeKey} disabled={!ready} busy={busy} icon={<Play size={20}/>} placeholder="AIza…" onSave={async()=>{if(await send({action:'saveSecret',provider:'youtube',key:youtubeKey},'youtube-save'))setYoutubeKey('');}} onTest={()=>void send({action:'test',provider:'youtube'},'youtube-test')} onRemove={()=>void send({action:'removeSecret',provider:'youtube'},'youtube-remove')}/>
   <CredentialCard provider="elevenlabs" title="ElevenLabs" description="Narração e vozes do Voice Engine. Cole a chave secreta completa criada pela ElevenLabs; ela deve começar com sk_. Não use o API Key ID. Permissões mínimas: Text to Speech: Access + Voices: Read." status={elevenlabs} value={elevenlabsKey} onChange={setElevenlabsKey} disabled={!ready} busy={busy} icon={<Mic2 size={20}/>} placeholder="sk_…" minLength={8} onSave={async()=>{if(!elevenlabsKey.trim().startsWith('sk_')){onMessage('A chave da ElevenLabs precisa começar com sk_. O API Key ID não funciona como credencial.');return;}if(await send({action:'saveSecret',provider:'elevenlabs',key:elevenlabsKey},'elevenlabs-save'))setElevenlabsKey('');}} onTest={()=>void send({action:'test',provider:'elevenlabs'},'elevenlabs-test')} onRemove={()=>void send({action:'removeSecret',provider:'elevenlabs'},'elevenlabs-remove')}/>
   <VoiceApiCard
     status={voiceapi}
     disabled={!ready}
     busy={busy}
     baseUrl={voiceApiBaseUrl}
     apiKey={voiceApiKey}
     authMode={voiceApiAuthMode}
     onBaseUrl={setVoiceApiBaseUrl}
     onApiKey={setVoiceApiKey}
     onAuthMode={setVoiceApiAuthMode}
     onSave={async()=>{
       const ok=await send({
         action:'saveVoiceApi',
         baseUrl:voiceApiBaseUrl,
         apiKey:voiceApiKey,
         authMode:voiceApiAuthMode
       },'voiceapi-save');
       if(ok)setVoiceApiKey('');
     }}
     onTest={()=>void send({action:'test',provider:'voiceapi'},'voiceapi-test')}
     onRemove={()=>void send({action:'removeSecret',provider:'voiceapi'},'voiceapi-remove')}
   />
   <CredentialCard provider="algrow" title="Algrow TTS" description="Geração de voz via API oficial Algrow. Suporta ElevenLabs, Stealth e MiniMax por uma única chave Bearer." status={algrow} value={algrowKey} onChange={setAlgrowKey} disabled={!ready} busy={busy} icon={<Mic2 size={20}/>} placeholder="Algrow API key" minLength={8} onSave={async()=>{if(await send({action:'saveSecret',provider:'algrow',key:algrowKey},'algrow-save'))setAlgrowKey('');}} onTest={()=>void send({action:'test',provider:'algrow'},'algrow-test')} onRemove={()=>void send({action:'removeSecret',provider:'algrow'},'algrow-remove')}/>
   <CredentialCard provider="googleai" title="Google AI" description="Nano Banana e Veo para o Asset Factory." status={googleai} value={googleAiKey} onChange={setGoogleAiKey} disabled={!ready} busy={busy} icon={<ImageIcon size={20}/>} placeholder="AIza…" onSave={async()=>{if(await send({action:'saveSecret',provider:'googleai',key:googleAiKey},'googleai-save'))setGoogleAiKey('');}} onTest={()=>void send({action:'test',provider:'googleai'},'googleai-test')} onRemove={()=>void send({action:'removeSecret',provider:'googleai'},'googleai-remove')}/>

   <CredentialCard provider="pexels" title="Pexels" description="Fotos e vídeos para o Stock Media Engine." status={pexels} value={pexelsKey} onChange={setPexelsKey} disabled={!ready} busy={busy} icon={<Images size={20}/>} placeholder="Pexels API key" onSave={async()=>{if(await send({action:'saveSecret',provider:'pexels',key:pexelsKey},'pexels-save'))setPexelsKey('');}} onTest={()=>void send({action:'test',provider:'pexels'},'pexels-test')} onRemove={()=>void send({action:'removeSecret',provider:'pexels'},'pexels-remove')}/>
   <CredentialCard provider="pixabay" title="Pixabay" description="Imagens e vídeos alternativos para Stock Media." status={pixabay} value={pixabayKey} onChange={setPixabayKey} disabled={!ready} busy={busy} icon={<Film size={20}/>} placeholder="Pixabay API key" onSave={async()=>{if(await send({action:'saveSecret',provider:'pixabay',key:pixabayKey},'pixabay-save'))setPixabayKey('');}} onTest={()=>void send({action:'test',provider:'pixabay'},'pixabay-test')} onRemove={()=>void send({action:'removeSecret',provider:'pixabay'},'pixabay-remove')}/>
   <CredentialCard provider="unsplash" title="Unsplash" description="Fotografia editorial e stock em alta resolução. Imagens apenas." status={unsplash} value={unsplashKey} onChange={setUnsplashKey} disabled={!ready} busy={busy} icon={<ImageIcon size={20}/>} placeholder="Unsplash Access Key" minLength={8} onSave={async()=>{if(await send({action:'saveSecret',provider:'unsplash',key:unsplashKey},'unsplash-save'))setUnsplashKey('');}} onTest={()=>void send({action:'test',provider:'unsplash'},'unsplash-test')} onRemove={()=>void send({action:'removeSecret',provider:'unsplash'},'unsplash-remove')}/>

   <VecteezyCard
     status={vecteezy}
     disabled={!ready}
     busy={busy}
     accountId={vecteezyAccountId}
     secretKey={vecteezySecretKey}
     onAccountId={setVecteezyAccountId}
     onSecretKey={setVecteezySecretKey}
     onSave={async()=>{
       const ok=await send({action:'saveVecteezy',accountId:vecteezyAccountId,secretKey:vecteezySecretKey},'vecteezy-save');
       if(ok){setVecteezyAccountId('');setVecteezySecretKey('');}
     }}
     onTest={()=>void send({action:'test',provider:'vecteezy'},'vecteezy-test')}
     onRemove={()=>void send({action:'removeSecret',provider:'vecteezy'},'vecteezy-remove')}
   />

   <R2Card
     status={r2}
     disabled={!ready}
     busy={busy}
     accountId={r2AccountId}
     accessKeyId={r2AccessKeyId}
     secretAccessKey={r2SecretAccessKey}
     bucket={r2Bucket}
     publicUrl={r2PublicUrl}
     onAccountId={setR2AccountId}
     onAccessKeyId={setR2AccessKeyId}
     onSecretAccessKey={setR2SecretAccessKey}
     onBucket={setR2Bucket}
     onPublicUrl={setR2PublicUrl}
     onSave={async()=>{
       const ok=await send({
         action:'saveR2',
         accountId:r2AccountId,
         accessKeyId:r2AccessKeyId,
         secretAccessKey:r2SecretAccessKey,
         bucket:r2Bucket,
         publicUrl:r2PublicUrl
       },'r2-save');
       if(ok){setR2AccountId('');setR2AccessKeyId('');setR2SecretAccessKey('');setR2PublicUrl('');}
     }}
     onTest={()=>void send({action:'test',provider:'r2'},'r2-test')}
     onRemove={()=>void send({action:'removeSecret',provider:'r2'},'r2-remove')}
   />

  </div>

  <div className="model-panel">
   <div className="model-copy"><span className="integration-icon openai"><BrainCircuit size={18}/></span><div><strong>Modelo principal e contingência</strong><p>Nemotron é o modelo principal. OpenAI é acionada automaticamente como segunda opção quando a NVIDIA falhar.</p></div></div>
   <div className="model-selects"><label>Pesquisa e análise<select value={analysisModel} disabled={!ready} onChange={event=>setAnalysisModel(event.target.value)}>{models.map(model=><option key={model.id} value={model.id}>{model.name} — {model.description}</option>)}</select></label><label>Roteiros em inglês<select value={scriptModel} disabled={!ready} onChange={event=>setScriptModel(event.target.value)}>{models.map(model=><option key={model.id} value={model.id}>{model.name} — {model.description}</option>)}</select></label></div>
   <div className="model-actions"><a href="https://build.nvidia.com/nvidia/nemotron-3.5-lightning-30b-a3b/apireference" target="_blank" rel="noreferrer">Ver catálogo oficial <ExternalLink size={13}/></a><button className="button primary" disabled={!ready||!!busy} onClick={()=>void send({action:'saveModels',analysisModel,scriptModel},'models')}><Check size={16}/>{busy==='models'?'Salvando…':'Salvar modelos'}</button></div>
  </div>
 </section>;
}

function NexLevCard({
 status,disabled,busy,onConnect,onValidate,onDisconnect
}:{
 status:NexLevStatus;disabled:boolean;busy:string;
 onConnect:()=>void;onValidate:()=>void;onDisconnect:()=>void;
}){
 const connected=status.configured&&status.status==='connected';
 return <article className="credential-card">
  <div className="credential-head">
   <span className="integration-icon nexlev"><BrainCircuit size={20}/></span>
   <div><h3>NexLev Intelligence</h3><p>Outliers, canais recém-criados, vídeos virais, similares, transcripts e sinais de nicho via OAuth da sua conta NexLev.</p></div>
   <span className={`tag ${connected?'green':''}`}>{connected?`Conectado · ${status.toolCount} ferramentas`:status.status==='needs-reauth'?'Reconectar':'Pendente'}</span>
  </div>
  <p className="credential-note">
   {connected
     ?'OAuth ativo. As cotas e permissões são as da conta NexLev autenticada; nenhum token retorna ao navegador.'
     :'Conecte a mesma conta NexLev paga usada no dashboard. Não é necessário copiar API key.'}
  </p>
  {status.error&&<p className="credential-note">{status.error}</p>}
  <div className="credential-actions">
   <button className="button primary small" disabled={disabled||!!busy} onClick={onConnect}>
    {status.configured?'Reconectar NexLev':'Conectar NexLev'}
   </button>
   <button className="button subtle small" disabled={disabled||!connected||!!busy} onClick={onValidate}>
    {busy==='nexlev-validate'?'Validando…':'Validar conexão'}
   </button>
   {status.configured&&<button className="icon-button danger" aria-label="Desconectar NexLev" disabled={!!busy} onClick={onDisconnect}><Trash2 size={17}/></button>}
  </div>
 </article>;
}

function CredentialCard({
 provider,title,description,status,value,onChange,disabled,busy,icon,placeholder,minLength=20,onSave,onTest,onRemove
}:{
 provider:Provider;title:string;description:string;status:Status;value:string;onChange:(value:string)=>void;
 disabled:boolean;busy:string;icon:React.ReactNode;placeholder:string;minLength?:number;
 onSave:()=>void;onTest:()=>void;onRemove:()=>void
}){
 const prefix=provider;
 return <article id={provider==='nvidia'?'nvidia-api-configuration':undefined} className={`credential-card ${provider==='nvidia'?'primary-ai-provider':''}`}>
  <div className="credential-head"><span className={`integration-icon ${prefix}`}>{icon}</span><div><h3>{title}</h3><p>{description}</p></div><span className={`tag ${status.configured?'green':''}`}>{status.configured?(status.last4?`Chave salva · ••••${status.last4}`:'Chave salva'):'Pendente'}</span></div>
  <label>{provider==='nvidia'?'Chave da API NVIDIA Nemotron':'Chave privada'}<input id={provider==='nvidia'?'nvidia-api-key':undefined} type="password" autoComplete="new-password" spellCheck={false} aria-label={provider==='nvidia'?'Chave da API NVIDIA Nemotron':`Chave privada ${title}`} placeholder={status.configured?'Cole uma nova chave para substituir':placeholder} value={value} disabled={disabled} onChange={event=>onChange(event.target.value)}/></label>
  <p className="credential-note">{status.source==='vault'?'Cifrada no Supabase Vault. Use “Testar conexão” para validar acesso e quota.':status.source==='environment'?'Definida no ambiente de hospedagem. Use “Testar conexão” para validar acesso e quota.':'O valor nunca retorna para o navegador.'}</p>
  <div className="credential-actions"><button className="button primary small" disabled={disabled||value.trim().length<minLength||!!busy} onClick={onSave}>{busy===`${prefix}-save`?'Validando…':'Validar e salvar'}</button><button className="button subtle small" disabled={disabled||!status.configured||!!busy} onClick={onTest}>{busy===`${prefix}-test`?'Testando…':'Testar conexão'}</button>{(status.source==='vault'||status.source==='local-encrypted-db')&&<button className="icon-button danger" aria-label={`Remover chave ${title}`} disabled={!!busy} onClick={onRemove}><Trash2 size={17}/></button>}</div>
 </article>;
}

function VoiceApiCard({
 status,disabled,busy,baseUrl,apiKey,authMode,onBaseUrl,onApiKey,onAuthMode,onSave,onTest,onRemove
}:{
 status:Status;disabled:boolean;busy:string;baseUrl:string;apiKey:string;authMode:'xi-api-key'|'bearer';
 onBaseUrl:(value:string)=>void;onApiKey:(value:string)=>void;onAuthMode:(value:'xi-api-key'|'bearer')=>void;
 onSave:()=>void;onTest:()=>void;onRemove:()=>void;
}){
 const complete=/^https:\/\//i.test(baseUrl.trim())&&apiKey.trim().length>=8;
 return <article className="credential-card">
  <div className="credential-head"><span className="integration-icon voiceapi"><Mic2 size={20}/></span><div><h3>AI33 Guru / Voice API externa</h3><p>Suporta a API assíncrona AI33 Pro do Ferramentas Guru e provedores compatíveis com ElevenLabs. Chave e Base URL ficam cifradas no cofre.</p></div><span className={`tag ${status.configured?'green':''}`}>{status.configured?(status.last4?`Conectado · ••••${status.last4}`:'Conectado'):'Pendente'}</span></div>
  <label>Base URL<input value={baseUrl} disabled={disabled} onChange={e=>onBaseUrl(e.target.value)} placeholder="https://ai33.acessoferramentasguru.online/__api"/></label>
  <label>API Key<input type="password" autoComplete="new-password" spellCheck={false} value={apiKey} disabled={disabled} onChange={e=>onApiKey(e.target.value)} placeholder={status.configured?'Cole uma nova chave para substituir':'API key da provedora'}/></label>
  <label>Autenticação<select value={authMode} disabled={disabled} onChange={e=>onAuthMode(e.target.value as 'xi-api-key'|'bearer')}><option value="xi-api-key">xi-api-key · compatível ElevenLabs</option><option value="bearer">Authorization: Bearer</option></select></label>
  <p className="credential-note">Para AI33 Guru use a Base URL https://ai33.acessoferramentasguru.online/__api e autenticação xi-api-key. A validação consulta apenas o catálogo; não gera áudio nem consome créditos de TTS.</p>
  <div className="credential-actions"><button className="button primary small" disabled={disabled||!complete||!!busy} onClick={onSave}>{busy==='voiceapi-save'?'Validando…':'Validar e salvar'}</button><button className="button subtle small" disabled={disabled||!status.configured||!!busy} onClick={onTest}>{busy==='voiceapi-test'?'Testando…':'Testar conexão'}</button>{(status.source==='vault'||status.source==='local-encrypted-db')&&<button className="icon-button danger" aria-label="Remover Voice API externa" disabled={!!busy} onClick={onRemove}><Trash2 size={17}/></button>}</div>
 </article>;
}

function VecteezyCard({
 status,disabled,busy,accountId,secretKey,onAccountId,onSecretKey,onSave,onTest,onRemove
}:{
 status:Status;disabled:boolean;busy:string;accountId:string;secretKey:string;
 onAccountId:(value:string)=>void;onSecretKey:(value:string)=>void;
 onSave:()=>void;onTest:()=>void;onRemove:()=>void;
}){
 const complete=/^\d+$/.test(accountId.trim())&&secretKey.trim().length>=8;
 return <article className="credential-card">
  <div className="credential-head"><span className="integration-icon vecteezy"><Film size={20}/></span><div><h3>Vecteezy</h3><p>Fotos e vídeos não gerados por IA para o Stock Media Engine.</p></div><span className={`tag ${status.configured?'green':''}`}>{status.configured?(status.last4?`Conectado · ••••${status.last4}`:'Conectado'):'Pendente'}</span></div>
  <label>ID da conta<input inputMode="numeric" autoComplete="off" value={accountId} disabled={disabled} onChange={e=>onAccountId(e.target.value.replace(/\D/g,''))} placeholder={status.configured?'Preencha os dois campos para substituir':'ID numérico da conta Vecteezy'}/></label>
  <label>Chave Secreta<input type="password" autoComplete="new-password" spellCheck={false} value={secretKey} disabled={disabled} onChange={e=>onSecretKey(e.target.value)} placeholder="Vecteezy Secret Key"/></label>
  <p className="credential-note">A busca usa a API V2 oficial com filtro para conteúdo não gerado por IA. Downloads preservam licença e atribuição no Asset Vault.</p>
  <div className="credential-actions"><button className="button primary small" disabled={disabled||!complete||!!busy} onClick={onSave}>{busy==='vecteezy-save'?'Validando…':'Validar e salvar'}</button><button className="button subtle small" disabled={disabled||!status.configured||!!busy} onClick={onTest}>{busy==='vecteezy-test'?'Testando…':'Testar conexão'}</button>{(status.source==='vault'||status.source==='local-encrypted-db')&&<button className="icon-button danger" aria-label="Remover Vecteezy" disabled={!!busy} onClick={onRemove}><Trash2 size={17}/></button>}</div>
 </article>;
}

function R2Card({
 status,disabled,busy,accountId,accessKeyId,secretAccessKey,bucket,publicUrl,
 onAccountId,onAccessKeyId,onSecretAccessKey,onBucket,onPublicUrl,onSave,onTest,onRemove
}:{
 status:Status;disabled:boolean;busy:string;accountId:string;accessKeyId:string;secretAccessKey:string;
 bucket:string;publicUrl:string;onAccountId:(v:string)=>void;onAccessKeyId:(v:string)=>void;
 onSecretAccessKey:(v:string)=>void;onBucket:(v:string)=>void;onPublicUrl:(v:string)=>void;
 onSave:()=>void;onTest:()=>void;onRemove:()=>void
}){
 const complete=accountId.trim().length>=10&&accessKeyId.trim().length>=8&&secretAccessKey.trim().length>=16&&bucket.trim().length>=3;
 return <article className="credential-card">
  <div className="credential-head"><span className="integration-icon r2"><HardDrive size={20}/></span><div><h3>Cloudflare R2</h3><p>Asset Vault e storage privado das mídias da operação.</p></div><span className={`tag ${status.configured?'green':''}`}>{status.configured?(status.last4?`Conectado · ••••${status.last4}`:'Conectado'):'Pendente'}</span></div>
  <label>Account ID<input type="password" autoComplete="new-password" value={accountId} disabled={disabled} onChange={e=>onAccountId(e.target.value)} placeholder={status.configured?'Preencha todos os campos para substituir':'Cloudflare Account ID'}/></label>
  <label>Access Key ID<input type="password" autoComplete="new-password" value={accessKeyId} disabled={disabled} onChange={e=>onAccessKeyId(e.target.value)} placeholder="R2 Access Key ID"/></label>
  <label>Secret Access Key<input type="password" autoComplete="new-password" value={secretAccessKey} disabled={disabled} onChange={e=>onSecretAccessKey(e.target.value)} placeholder="R2 Secret Access Key"/></label>
  <label>Bucket<input value={bucket} disabled={disabled} onChange={e=>onBucket(e.target.value)} placeholder="cacadores-media"/></label>
  <label>Public URL <small>opcional</small><input value={publicUrl} disabled={disabled} onChange={e=>onPublicUrl(e.target.value)} placeholder="https://media.seudominio.com"/></label>
  <p className="credential-note"><Cloud size={13}/> Mídia nova usa R2 quando esta conexão está ativa. Assets antigos do Supabase continuam legíveis pelo storage híbrido.</p>
  <div className="credential-actions"><button className="button primary small" disabled={disabled||!complete||!!busy} onClick={onSave}>{busy==='r2-save'?'Validando…':'Validar e salvar'}</button><button className="button subtle small" disabled={disabled||!status.configured||!!busy} onClick={onTest}>{busy==='r2-test'?'Testando…':'Testar conexão'}</button>{(status.source==='vault'||status.source==='local-encrypted-db')&&<button className="icon-button danger" aria-label="Remover Cloudflare R2" disabled={!!busy} onClick={onRemove}><Trash2 size={17}/></button>}</div>
 </article>;
}
