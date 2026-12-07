import {randomBytes,scryptSync,timingSafeEqual,createHash,randomUUID} from 'node:crypto';
export const id=()=>randomUUID();
export const now=()=>new Date().toISOString();
export const digest=value=>createHash('sha256').update(String(value)).digest('hex');
export const token=()=>randomBytes(32).toString('hex');
export function hashPassword(password){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex')}
export function checkPassword(password,stored){try{const [salt,hash]=stored.split(':');return timingSafeEqual(Buffer.from(hash,'hex'),scryptSync(password,salt,64))}catch{return false}}
export class HttpError extends Error{constructor(status,message){super(message);this.status=status}}
export function requireText(value,field,max=2000,min=1){if(typeof value!=='string'||value.trim().length<min||value.trim().length>max)throw new HttpError(400,field+' is invalid');return value.trim()}
export function emailOf(value){const email=requireText(value,'Email',254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new HttpError(400,'Invalid email');return email}
export function passwordOf(value){if(typeof value!=='string'||value.length<10||value.length>128)throw new HttpError(400,'Password must contain 10–128 characters');return value}
export function safeUser(u){const {password,...rest}=u;return rest}
export function cookies(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(s=>s.trim().split('=')).filter(a=>a.length===2))}
export const sensitive=category=>['medical','mental_health'].includes(category);
export function canAccess(user,ticket){
 const department=ticket.department_id||ticket.category;
 const protectedTicket=sensitive(ticket.category)||sensitive(department);
 return user.role==='student'?ticket.user_id===user.id:user.role==='admin'?!protectedTicket:user.role==='staff'&&user.department===department;
}

