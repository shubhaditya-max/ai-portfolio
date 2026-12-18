const {test}=require('node:test');const assert=require('node:assert/strict');const {reserveQuota}=require('../server/quota.cjs');
const env={UPSTASH_REDIS_REST_URL:'https://redis.example',UPSTASH_REDIS_REST_TOKEN:'fake'};
test('shared quota uses hashed IP and interprets rejection',async()=>{let body;const fetcher=async(u,o)=>{body=o.body;return {ok:true,json:async()=>({result:0})}};assert.equal(await reserveQuota({socket:{remoteAddress:'1.2.3.4'}},env,fetcher,0),false);assert.ok(!body.includes('1.2.3.4'));assert.ok(body.includes('{portfolio}:global:0'))});
test('shared quota fails closed on missing config and bad response',async()=>{await assert.rejects(reserveQuota({},{}));await assert.rejects(reserveQuota({},env,async()=>({ok:true,json:async()=>({error:'failed'})}))) });
