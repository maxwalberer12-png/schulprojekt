export function localRandom(seed=0){let state=(Number.isFinite(seed)?Math.trunc(seed):0)>>>0;return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}}
export function shuffleLocal<T>(values:readonly T[],random:()=>number):T[]{const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function localCount(count:unknown,maximum=6){const n=Number(count);return Number.isFinite(n)?Math.max(1,Math.min(maximum,Math.floor(n))):3}
