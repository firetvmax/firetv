const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const net = require('node:net');
test('SEO HTTP routing, metadata, compression and privacy headers', async () => {
  const root = path.resolve(__dirname,'..');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'firetv-seo-'));
  for (const f of ['server.js','index.html','robots.txt','sitemap.xml']) fs.copyFileSync(path.join(root,f),path.join(dir,f));
  fs.writeFileSync(path.join(dir,'config.js'),"const cfg = { supabaseUrl: 'https://fixture.invalid', supabaseAnonKey: 'fixture' };");
  fs.writeFileSync(path.join(dir,'mock.cjs'),"global.fetch = async (input) => { const u = new URL(input); const slug = u.searchParams.get('slug'); return {ok:true,json:async()=>slug==='eq.test-device'?[{slug:'test-device',name:'Test & appareil',description:'Description unique'}]:[]}; };");
  const socket = net.createServer();
  await new Promise(resolve=>socket.listen(0,'127.0.0.1',resolve));
  const port = socket.address().port;
  await new Promise(resolve=>socket.close(resolve));
  const child = spawn(process.execPath,['--require',path.join(dir,'mock.cjs'),path.join(dir,'server.js')],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
  try {
    await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('Server startup timeout')),5000);child.once('exit',code=>{clearTimeout(timeout);reject(new Error('Server exit '+code));});child.stdout.once('data',()=>{clearTimeout(timeout);resolve();});});
    const base='http://127.0.0.1:'+port;
    const home=await fetch(base+'/');assert.equal(home.status,200);assert.equal(home.headers.get('content-encoding'),'gzip');
    const page=await fetch(base+'/appareil/test-device');assert.equal(page.status,200);
    const html=await page.text();assert.match(html,/<h1>Test &amp; appareil<\/h1>/);assert.match(html,/canonical" href="https:\/\/www\.firetvmax\.store\/appareil\/test-device"/);assert.match(html,/Description unique/);
    for(const p of ['/appareil/unknown','/offres/unknown','/unknown','/server.js','/tools/seo-http.test.cjs']) assert.equal((await fetch(base+p)).status,404,p);
    const login=await fetch(base+'/connexion');assert.match(login.headers.get('x-robots-tag'),/noindex/);
    const redirect=await new Promise((resolve,reject)=>{require('node:http').get(base+'/offres?test=1',{headers:{Host:'firetvmax-production.up.railway.app'}},res=>{res.resume();resolve(res);}).on('error',reject);});assert.equal(redirect.statusCode,308);assert.equal(redirect.headers.location,'https://www.firetvmax.store/offres?test=1');
  } finally {child.kill();await new Promise(resolve=>child.once('exit',resolve));fs.rmSync(dir,{recursive:true,force:true});}
});
