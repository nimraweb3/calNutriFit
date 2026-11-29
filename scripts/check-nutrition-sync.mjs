import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
const marker=`nutrition-qa-${crypto.randomUUID()}`,date='1998-11-28';
let backend,uid;
try{
 backend=await server.ssrLoadModule('/src/backend.ts');
 const engine=await server.ssrLoadModule('/src/engine.ts');
 const {dailyBalance}=await server.ssrLoadModule('/src/daily-balance.ts');
 const {savedNutrition,undoNutrition}=await server.ssrLoadModule('/src/journal-feedback.ts');
 const credentials=JSON.parse(fs.readFileSync('.env.audit-test','utf8'));
 const login=await backend.cloud.auth.signInWithPassword(credentials);
 if(login.error)throw Error('Synthetic test account sign-in failed');uid=login.data.user.id;
 let before=await backend.loadJournal(uid);
 if(before.entries.some(e=>e.date===date)||before.workouts.some(e=>e.date===date)||before.supplementHistory.some(e=>e.date===date))throw Error('Fixture date occupied; no records changed.');
 const food={...JSON.parse(fs.readFileSync('public/data/usda-sr.json','utf8')).find(f=>f.id==='usda-sr-173044'),name:marker};
 const entry={id:crypto.randomUUID(),date,meal:'Snacks',time:'16:20',food,quantity:2,unit:food.unit,...engine.portion(food,2,food.unit)};
 const dose={id:crypto.randomUUID(),date,name:marker,quantity:.5,unit:'label serving',takenAt:new Date().toISOString(),nutrition:{...engine.zero,missing:['calories','protein','carbs','fat','fiber'],details:{magnesium:100}},provenance:{source:'Synthetic label',url:'https://dsld.od.nih.gov/',externalId:marker,market:'QA',retrieved:'2026-11-28',basis:'1 label serving',method:'label'}};
 const workout={id:crypto.randomUUID(),date,name:marker,minutes:30,calories:engine.activeWorkoutCalories(4,70,30),met:4,bodyWeightKg:70,calorieMethod:'met',energyKind:'active'};
 const saved=await backend.saveJournal(uid,before,{...before,entries:[...before.entries,entry],supplementHistory:[...before.supplementHistory,dose],workouts:[...before.workouts,workout]});
 const feedback=savedNutrition(before,saved);assert.equal(feedback.entries.length,1);assert.equal(feedback.supplements.length,1);
 await backend.cloud.auth.signOut({scope:'local'});const again=await backend.cloud.auth.signInWithPassword(credentials);if(again.error)throw Error('Synthetic reauthentication failed');
 let loaded=await backend.loadJournal(uid);const meal=loaded.entries.find(e=>e.food.name===marker),supp=loaded.supplementHistory.find(e=>e.name===marker),activity=loaded.workouts.find(e=>e.name===marker);
 assert.equal(meal.time,'16:20');assert.equal(meal.food.provenance.externalId,'173044');assert.equal(meal.nutrition.calories,136);assert.equal(supp.nutrition.details.magnesium,100);assert.ok(supp.nutrition.missing.includes('calories'));assert.equal(supp.provenance.externalId,marker);assert.equal(activity.energyKind,'active');
 assert.equal(dailyBalance(loaded,date).net,26);
 const undone=await backend.saveJournal(uid,loaded,undoNutrition(loaded,feedback));assert.equal(undone.entries.filter(e=>e.food.name===marker).length,0);assert.equal(undone.supplementHistory.filter(e=>e.name===marker).length,0);
 console.log('PASS: synthetic login, food source/time snapshot, fractional elemental magnesium and unknown flags, active workout metadata, fresh login totals, confirmed undo persisted.');
}catch(e){console.error(e.message);process.exitCode=1}
finally{
 if(uid&&backend){try{const current=await backend.loadJournal(uid);await backend.saveJournal(uid,current,{...current,entries:current.entries.filter(e=>e.food.name!==marker),supplementHistory:current.supplementHistory.filter(e=>e.name!==marker),workouts:current.workouts.filter(e=>e.name!==marker)});const clean=await backend.loadJournal(uid);assert.ok(!clean.entries.some(e=>e.food.name===marker)&&!clean.supplementHistory.some(e=>e.name===marker)&&!clean.workouts.some(e=>e.name===marker));console.log('PASS: all test-created records removed; unrelated records preserved.')}catch(e){console.error('Synthetic fixture cleanup failed: '+e.message);process.exitCode=1}}
 if(backend?.cloud)await backend.cloud.auth.signOut({scope:'local'});await server.close();
}
