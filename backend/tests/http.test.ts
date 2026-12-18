import {test} from 'node:test';import assert from 'node:assert/strict';
process.env.NODE_ENV='test';
const {app}=await import('../src/index.js');
test('health and authentication boundary',async()=>{const server=app.listen(0);try{const address=server.address();if(!address||typeof address==='string')throw Error('No ephemeral port');const base=`http://127.0.0.1:${address.port}`;const h=await fetch(`${base}/api/health`);assert.equal(h.status,200);assert.equal((await h.json()).status,'ok');const denied=await fetch(`${base}/api/dashboard`);assert.equal(denied.status,401);}finally{server.close();}});
