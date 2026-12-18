const {createHmac}=require('node:crypto');
const script = `local ip=tonumber(redis.call('GET',KEYS[1]) or '0'); local total=tonumber(redis.call('GET',KEYS[2]) or '0'); if ip>=10 or total>=1000 then return 0 end; redis.call('INCR',KEYS[1]); redis.call('EXPIRE',KEYS[1],120); redis.call('INCR',KEYS[2]); redis.call('EXPIRE',KEYS[2],172800); return 1`;
async function reserveQuota(req,env=process.env,fetcher=fetch,now=Date.now()) {
 const endpoint=env.UPSTASH_REDIS_REST_URL, token=env.UPSTASH_REDIS_REST_TOKEN;
 if(!endpoint || !token) throw new Error('Quota configuration missing');
 const url=new URL(endpoint);if(url.protocol!=='https:' || url.username || url.password)throw new Error('Invalid quota endpoint');
 const ip=String(req.headers?.['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
 const digest=createHmac('sha256',token).update(ip).digest('hex');
 const minute=Math.floor(now/60000),day=Math.floor(now/86400000);
 const response=await fetcher(url,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(['EVAL',script,'2',`{portfolio}:ip:${digest}:${minute}`,`{portfolio}:global:${day}`]),signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw new Error('Quota service unavailable');
 const data=await response.json();if(data.error || ![0,1].includes(data.result))throw new Error('Invalid quota response');
 return data.result===1;
}
module.exports={reserveQuota};
