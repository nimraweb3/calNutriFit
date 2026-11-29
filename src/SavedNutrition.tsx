import {useState} from 'react';
import {feedbackNutrition,type JournalFeedback} from './journal-feedback';
import {NutritionDetails} from './NutritionDetails';
import type {Entry} from './engine';
export default function SavedNutrition({feedback,close,undo,edit}:{feedback:JournalFeedback;close:()=>void;undo:()=>Promise<boolean>;edit:(entry:Entry)=>void}){
 const [busy,setBusy]=useState(false);const n=feedbackNutrition(feedback);
 const records=[...feedback.entries,...feedback.supplements];
 return <aside className="saved-nutrition" aria-label="Saved nutrition"><div role="status"><strong>Added to your journal</strong><p>{records.length===1?('food' in records[0]?records[0].food.name:records[0].name):`${records.length} entries saved`}</p></div>
 <button type="button" className="text-button saved-close" aria-label="Dismiss saved nutrition" onClick={close}>×</button>
 <p>{n.missing?.includes('calories')?'Calories incomplete':`${Math.round(n.calories)} kcal`} · {Math.round(n.protein*10)/10} g protein</p>
 <details><summary>View nutrition breakdown</summary><p>{Math.round(n.carbs*10)/10} g carbs · {Math.round(n.fat*10)/10} g fat · {Math.round(n.fiber*10)/10} g fiber</p>{n.missing?.length?<p>Not supplied for every item: {n.missing.join(', ')}. These are known subtotals.</p>:null}<NutritionDetails details={n.details}/>{records.map(r=><p key={r.id}>{r.date} · {r.quantity} {r.unit}</p>)}</details>
 <div className="inline-meta">{feedback.entries.length===1&&<button type="button" className="text-button" onClick={()=>edit(feedback.entries[0])}>Edit meal</button>}<button type="button" className="text-button" disabled={busy} onClick={async()=>{setBusy(true);try{if(await undo())close()}finally{setBusy(false)}}}>{busy?'Undoing…':'Undo addition'}</button></div></aside>
}
