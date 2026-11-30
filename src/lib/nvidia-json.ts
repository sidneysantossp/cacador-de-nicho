export function parseNvidiaJsonContent(content:string):unknown{
  const cleaned=content
    .replace(/<think>[\\s\\S]*?<\\/think>/gi,'')
    .replace(/```(?:json)?/gi,'')
    .trim();
  const start=cleaned.indexOf('{');
  const end=cleaned.lastIndexOf('}');
  if(start<0||end<start)throw new Error('Nemotron returned no JSON object.');
  return JSON.parse(cleaned.slice(start,end+1)) as unknown;
}
