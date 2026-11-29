import {spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {loadEnv} from 'vite';
const target=process.env.VERCEL_ENV;
const env=loadEnv('production',process.cwd(),'VITE_');
const key=env.VITE_SUPABASE_PUBLISHABLE_KEY||env.VITE_SUPABASE_ANON_KEY;
if(target==='production'){
 if(!env.VITE_SUPABASE_URL||!key)throw Error('Production requires VITE_SUPABASE_URL and a browser-public Supabase key.');
 const url=new URL(env.VITE_SUPABASE_URL);if(url.protocol!=='https:')throw Error('Production backend must use HTTPS.');
 if(key.startsWith('eyJ')){if(JSON.parse(Buffer.from(key.split('.')[1],'base64url')).role!=='anon')throw Error('Privileged backend keys are forbidden in the frontend.');}
 else if(!key.startsWith('sb_publishable_'))throw Error('Expected a browser-public publishable or anon key.');
}
// No production credentials in previews. Set up an isolated test backend before changing this policy.
if(target==='preview'&&(env.VITE_SUPABASE_URL||key))throw Error('Preview builds must remain disconnected from production data. Remove backend variables from the Preview environment.');
for(const args of [['test'],['run','build']]){
 const result=spawnSync(process.execPath,[process.env.npm_execpath,...args],{stdio:'inherit',env:process.env});
 if(result.error)throw result.error;if(result.status!==0)process.exit(result.status||1);
}
const sha=process.env.VERCEL_GIT_COMMIT_SHA;
if(sha&&!/^[a-f0-9]{40}$/i.test(sha))throw Error('Invalid build commit identifier.');
writeFileSync('dist/deployment.json',JSON.stringify({commit:sha||null,branch:process.env.VERCEL_GIT_COMMIT_REF||null,environment:target||'local',builtAt:new Date().toISOString()}));
console.log('Quality-gated build complete; deployment metadata written.');
