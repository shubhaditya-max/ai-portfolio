const {test}=require('node:test');
const assert=require('node:assert/strict');
const handler=require('../api/chat.js');
let id=0;
process.env.UPSTASH_REDIS_REST_URL='https://redis.example';
process.env.UPSTASH_REDIS_REST_TOKEN='test';
function setFetch(fn){global.fetch=async(url,...args)=>String(url).startsWith('https://redis.example')?{ok:true,json:async()=>({result:1})}:fn(url,...args);}
async function call(body,ip=String(++id),method='POST'){
 const res={code:200,headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}};
 await handler({method,body,headers:{'x-vercel-forwarded-for':ip}},res);return res;
}
test('chat normal request, validation, upstream errors and rate limit',async()=>{
 process.env.GEMINI_API_KEY='test-only';
 let calls=0;
 setFetch(async()=>{calls++;return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:'Hello'}]}}]})}});
 assert.equal((await call({message:'Hello'})).body.reply,'Hello');
 for(const body of [null,{}, {message:42},{message:' '},{message:'x'.repeat(1001)},{message:'hi',history:{}},{message:'hi',history:[{role:'user',parts:[{text:42}]}]}])assert.equal((await call(body)).code,400);
 assert.equal(calls,1);
 assert.equal((await call({},'method','GET')).code,405);
 setFetch(async()=>({ok:false,status:503,text:async()=>'sensitive upstream detail'}));
 const failed=await call({message:'hi'});assert.equal(failed.code,500);assert.ok(!JSON.stringify(failed.body).includes('sensitive'));
 setFetch(async()=>({ok:true,json:async()=>({candidates:[{content:{parts:[{text:'ok'}]}}]})}));
 for(let i=0;i<10;i++)assert.equal((await call({message:'hi'},'limited')).code,200);
 assert.equal((await call({message:'hi'},'limited')).code,429);
});

