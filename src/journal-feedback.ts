import {total,type Store,type Entry,type SupplementRecord} from './engine';
export type JournalFeedback={entries:Entry[];supplements:SupplementRecord[]};
export function savedNutrition(before:Store,after:Store):JournalFeedback|null{
 const entries=after.entries.filter(e=>!before.entries.some(old=>old.id===e.id));
 const supplements=after.supplementHistory.filter(e=>!before.supplementHistory.some(old=>old.id===e.id));
 return entries.length||supplements.length?{entries,supplements}:null;
}
export function feedbackNutrition(feedback:JournalFeedback){return total([...feedback.entries,...feedback.supplements].map(e=>e.nutrition))}
// Only undo unchanged snapshots. Never delete an entry that was edited after confirmation.
export function undoNutrition(store:Store,feedback:JournalFeedback):Store{
 const unchanged=(record:Entry|SupplementRecord,originals:(Entry|SupplementRecord)[])=>originals.some(old=>old.id===record.id&&JSON.stringify(old)===JSON.stringify(record));
 if(feedback.entries.some(e=>!store.entries.some(current=>unchanged(current,[e])))||feedback.supplements.some(e=>!store.supplementHistory.some(current=>unchanged(current,[e]))))throw Error('These records changed. Review them in your journal before removing them.');
 return {...store,entries:store.entries.filter(e=>!unchanged(e,feedback.entries)),supplementHistory:store.supplementHistory.filter(e=>!unchanged(e,feedback.supplements))};
}
