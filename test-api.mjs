import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
const env = Object.fromEntries(readFileSync('.env.local','utf8').split(/\r?\n/).filter(l=>/^EXPO_PUBLIC_SUPABASE_KEY=/.test(l)).map(l=>[l.slice(0,l.indexOf('=')),l.slice(l.indexOf('=')+1).trim().replace(/^["']|["']$/g,'')]));
const key=env.EXPO_PUBLIC_SUPABASE_KEY;
if(!key) throw Error('Missing EXPO_PUBLIC_SUPABASE_KEY in .env.local');
const rl=createInterface({input:stdin,output:stdout});
const email=await rl.question('Test account email: ');
rl.close();
const password=process.env.HYBRID_TEST_PASSWORD;
if(!password) throw Error('Set HYBRID_TEST_PASSWORD using the hidden terminal prompt first.');
const url='https://osgeutnplzfqfulxrqpl.supabase.co';
const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const {data,error}=await client.auth.signInWithPassword({email,password});
if(error) throw Error('Login failed: '+error.message);
const photoPath=process.argv[2];
const tests= [['fitness-coach',{question:'What is progressive overload?'}],['estimate-meal',{description:'200 grams of cooked rice and 100 grams of chicken breast'}]];
if(photoPath){const image=readFileSync(photoPath);const mime=/\.png$/i.test(photoPath)?'image/png':/\.webp$/i.test(photoPath)?'image/webp':'image/jpeg';if(image.length>5000000)throw Error('Choose a JPEG, PNG or WebP under 5 MB');tests.push(['estimate-meal',{description:'Estimate the pictured meal; explain portion assumptions.',image:image.toString('base64'),mime}]);}
for(const [name,body] of tests){
 const start=Date.now();
 try{
 const res=await fetch(url+'/functions/v1/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+data.session.access_token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
 const raw=await res.text();
 let result;try{result=JSON.parse(raw)}catch{result=raw}
 console.log('\n'+name+' | HTTP '+res.status+' | '+(Date.now()-start)+' ms');
 console.log(result);
 const valid=res.ok&&result&&!result.error&&(name==='fitness-coach'?typeof result.answer==='string'&&result.answer.length>0:typeof result.name==='string'&&Number.isFinite(result.calories));
 if(!valid){process.exitCode=1;console.log('FAIL: unexpected response');}else console.log('PASS');
 }catch(e){console.error(name,e.message);process.exitCode=1;}
}
let testId;
try{
 const day=new Date().toISOString().slice(0,10);
 const payload={name:'API smoke test',calories:435,protein:34.5,carbs:56,fat:4.5,source:'manual'};
 const inserted=await client.from('hybrid_logs').insert({user_id:data.user.id,kind:'meal',day,payload}).select('id').single();
 if(inserted.error)throw inserted.error;
 testId=inserted.data.id;
 const read=await client.from('hybrid_logs').select('payload').eq('id',testId).single();
 if(read.error||read.data?.payload?.calories!==435)throw Error('Meal readback failed');
 console.log('Meal save/read: PASS');
}catch(e){console.error('Meal save/read: FAIL',e.message);process.exitCode=1}
finally{if(testId){const removed=await client.from('hybrid_logs').delete().eq('id',testId);if(removed.error){console.error('Test cleanup failed:',testId);process.exitCode=1}else console.log('Test meal removed');}}
await client.auth.signOut({scope:'local'});
