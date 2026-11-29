import {useEffect,useState} from 'react';
import {z} from 'zod';
import type {Food} from './engine';
const amount=z.number().finite().nonnegative();
const foodSchema=z.object({id:z.string().max(100),name:z.string().min(1).max(300),category:z.string().max(100),grams:z.number().positive(),unit:z.string().max(100),source:z.string().max(200),calories:amount,protein:amount,carbs:amount,fat:amount,fiber:amount,details:z.record(z.string(),amount).optional(),units:z.record(z.string(),z.number().positive()).optional()}).passthrough();
let cached:Food[]|undefined;let request:Promise<Food[]>|undefined;
export async function loadVerifiedFoods():Promise<Food[]>{
 if(cached)return cached;
 if(!request)request=Promise.all(['/data/usda-sr.json','/data/regional-recipes.json'].map(async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('The source-backed food library could not load.');return z.array(foodSchema).max(10000).parse(await r.json()) as Food[]})).then(groups=>{cached=groups.flat();return cached}).finally(()=>{request=undefined});
 return request;
}
export function useVerifiedFoods(){const [foods,setFoods]=useState<Food[]>(cached||[]),[error,setError]=useState('');useEffect(()=>{let active=true;loadVerifiedFoods().then(f=>{if(active)setFoods(f)}).catch(()=>{if(active)setError('Source-backed foods are unavailable right now. You can still use the starter catalog or your saved foods.');});return()=>{active=false}},[]);return {foods,error};}
