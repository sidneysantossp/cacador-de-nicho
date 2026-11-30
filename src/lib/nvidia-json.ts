export function parseNvidiaJsonContent(content:string):unknown{
  let cleaned=content;
  const thinkStart=cleaned.indexOf('<think>');
  if(thinkStart>=0){
    const thinkEnd=cleaned.indexOf('</think>',thinkStart);
    if(thinkEnd>=0)cleaned=cleaned.slice(0,thinkStart)+cleaned.slice(thinkEnd+'</think>'.length);
  }
  cleaned=cleaned.replaceAll('```json','').replaceAll('```','').trim();
  const start=cleaned.indexOf('{');
  const end=cleaned.lastIndexOf('}');
  if(start<0||end<start)throw new Error('Nemotron returned no JSON object.');
  return JSON.parse(cleaned.slice(start,end+1)) as unknown;
}
