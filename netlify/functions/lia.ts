export default async (req: Request) => {
  const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"POST,OPTIONS","content-type":"application/json"};
  if (req.method==="OPTIONS") return new Response("",{headers:cors});
  const key = process.env.GEMINI_API_KEY;
  if (!key) return new Response(JSON.stringify({error:"no key"}),{status:500,headers:cors});
  const {messages} = await req.json();
  const sys = messages.find((m:any)=>m.role==="system")?.content||"";
  const contents = messages.filter((m:any)=>m.role!=="system").map((m:any)=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content}]}));
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":key},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents})});
  const j:any = await r.json();
  const text = j?.candidates?.[0]?.content?.parts?.map((p:any)=>p.text).join("")||"";
  return new Response(JSON.stringify({text}),{status:r.ok&&text?200:502,headers:cors});
};
export const config = { path: "/lia" };
