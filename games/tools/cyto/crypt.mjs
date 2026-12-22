import {readFileSync as r,writeFileSync as w} from 'fs';import {webcrypto as c} from 'crypto';
const P='/home/claude/mumen-anatomy/games/cyto/pack/';const m=JSON.parse(r(P+'pack.json'));
const k0=await c.subtle.importKey('raw',new TextEncoder().encode('Mumen103Varna'),'PBKDF2',false,['deriveKey']);
export const key=await c.subtle.deriveKey({name:'PBKDF2',salt:Buffer.from(m.salt,'base64'),iterations:m.iter,hash:'SHA-256'},k0,{name:'AES-GCM',length:256},false,['decrypt','encrypt']);
export const dec=async f=>{const b=r(f);return Buffer.from(await c.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},key,b.subarray(12)))};
export const enc=async(f,d)=>{const iv=c.getRandomValues(new Uint8Array(12));w(f,Buffer.concat([iv,Buffer.from(await c.subtle.encrypt({name:'AES-GCM',iv},key,d))]))};
export {P};
