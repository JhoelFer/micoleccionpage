import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Search, Plus, LayoutGrid, List, Star, Heart, Pencil, Copy, Trash2, X, MapPin, Store, Calendar, TrendingUp, Package, Flame, ChevronDown, Sparkles, Footprints, ArrowRight, Minus, Sun, Moon, KeyRound, Eye, EyeOff, Loader2, PlugZap, LogOut, User as UserIcon, Mail, Lock, ShieldCheck } from 'lucide-react';
import spizikePhoto from './assets/f886d4434b5f6aac-img-u7533016724858984216-1.jpg';
import violetOrePhoto from './assets/0022109fce4c9665-img-u7533016724858984216-5.jpg';
import tripleWhitePhoto from './assets/b457be8be839c82a-img-u7533016724858984216-6.jpg';
import canaryPhoto from './assets/01e4d9be39fe3d91-img-u7533016724858984216-2.jpg';
import lot50Photo from './assets/3a4b5ab41c337817-img-u7533016724858984216-4.jpg';
import whatThePhoto from './assets/cb8a8ddb42ba3198-img-u7533016724858984216-3.jpg';

const SHOE_PHOTOS: Record<string, string> = {
  'Air Jordan Spizike Low "Houston Oilers"': spizikePhoto,
  'Air Jordan 4 "A Ma Maniére / Violet Ore"': violetOrePhoto,
  'Nike Air Force 1 \'07 "Triple White"': tripleWhitePhoto,
  'Air Jordan 1 Low OG "Canary / Travis Scott"': canaryPhoto,
  'Nike Dunk Low x Off-White "Lot 50"': lot50Photo,
  'Nike Air Force 1 Low "\'82 / What The"': whatThePhoto,
};
// Sin Drive ni Google Form - foto directa arrastrando
const ADMIN_EMAIL = 'jhoelalbornoz8989@gmail.com';
const ADMIN_NAME = 'Hache';
const ADMIN_PASSWORD_SALT = '9f3a7c1e2b8d4a5f6c0e1a2b3d4c5e6f';
const ADMIN_PASSWORD_HASH = 'e26d862bb450d96879ff13ab22380fd93c0f5887829ef01d76aa976b4b7c6abe';

type Status = 'En colección' | 'En venta' | 'Wishlist' | 'Vendido';
type Sneaker = { name: string; brand: string; colorway: string; size: string; condition: string; purchaseDate: string; paidPrice: number; marketPrice: number; store: string; location: string; notes: string; status: Status; favorite: boolean; uses: number; photoSource: 'real' | 'ai'; photoNote: string; photoData?: string; ownerId: string; };
type RecordItem = { id: string; value: Sneaker };
type FormState = Omit<Sneaker, 'paidPrice' | 'marketPrice' | 'uses' | 'ownerId'> & { paidPrice: string; marketPrice: string; uses: string };
type StoredUser = { name: string; email: string; passwordHash: string; passwordSalt: string };
type UserRecord = { id: string; value: StoredUser };
type AuthUser = { id: string; name: string; email: string };

const selectAllText = (e: React.FocusEvent<HTMLInputElement>) => { e.currentTarget.select(); };
const parseOptionalNumber = (v: string) => { const t = v.trim().replace(',', '.'); if (!t) return 0; return Number(t); };
const isValidOptionalNumber = (v: string) => { const t = v.trim().replace(',', '.'); if (!t) return true; return Number.isFinite(Number(t)); };
const toFormState = (v: Sneaker): FormState => ({ name: v.name, brand: v.brand, colorway: v.colorway, size: v.size, condition: v.condition, purchaseDate: v.purchaseDate, store: v.store, location: v.location, notes: v.notes, status: v.status, favorite: v.favorite, photoSource: v.photoSource || 'real', photoNote: v.photoNote || '', paidPrice: v.paidPrice == null ? '' : String(v.paidPrice), marketPrice: v.marketPrice == null ? '' : String(v.marketPrice), uses: v.uses == null ? '' : String(v.uses) });
const toSneaker = (f: FormState, ownerId: string): Sneaker => ({ ...f, ownerId, photoSource: f.photoSource || 'real', photoNote: f.photoNote || '', paidPrice: parseOptionalNumber(f.paidPrice), marketPrice: parseOptionalNumber(f.marketPrice), uses: parseOptionalNumber(f.uses) });
const BRANDS = ['Nike', 'Jordan', 'Adidas', 'New Balance', 'Puma', 'Vans', 'Converse', 'Otra'];
const CONDITIONS = ['Nuevo con caja', 'Nuevo sin caja', 'Usado 10/10', 'Usado 9/10', 'Usado 8/10', 'Usado 7/10', 'Para restaurar'];
const STATUSES: Status[] = ['En colección', 'En venta', 'Wishlist', 'Vendido'];
const EMPTY: FormState = { name: '', brand: 'Nike', colorway: '', size: '', condition: 'Nuevo con caja', purchaseDate: '', paidPrice: '', marketPrice: '', store: '', location: 'Caja 1', notes: '', status: 'En colección', favorite: false, uses: '', photoSource: 'real', photoNote: '' };
const EXAMPLES: FormState[] = [
  { name: 'Air Jordan Spizike Low "Houston Oilers"', brand: 'Jordan', colorway: 'Celeste con elephant print azul', size: '6.5 US / 38.5', condition: 'Usado 10/10', purchaseDate: '', paidPrice: '45000', marketPrice: '45000', store: '', location: 'Caja 1', notes: 'Houston Oilers', status: 'En colección', favorite: false, uses: '0', photoSource: 'real', photoNote: '' },
  { name: 'Air Jordan 4 "A Ma Maniére / Violet Ore"', brand: 'Jordan', colorway: 'Topo / violeta apagado', size: '7 US / 39', condition: 'Usado 10/10', purchaseDate: '', paidPrice: '70000', marketPrice: '70000', store: '', location: 'Caja 1', notes: '', status: 'En colección', favorite: false, uses: '0', photoSource: 'real', photoNote: '' },
  { name: "Nike Air Force 1 '07 \"Triple White\"", brand: 'Nike', colorway: 'Todo blanco', size: '5.5 US / 37.5', condition: 'Usado 10/10', purchaseDate: '', paidPrice: '70000', marketPrice: '70000', store: '', location: 'Caja 1', notes: '', status: 'En colección', favorite: false, uses: '0', photoSource: 'real', photoNote: '' },
  { name: 'Air Jordan 1 Low OG "Canary / Travis Scott"', brand: 'Jordan', colorway: 'Amarillo, blanco y swoosh azul', size: '7 US / 39', condition: 'Usado 10/10', purchaseDate: '', paidPrice: '150000', marketPrice: '150000', store: '', location: 'Caja 1', notes: '', status: 'En colección', favorite: false, uses: '0', photoSource: 'real', photoNote: '' },
  { name: 'Nike Dunk Low x Off-White "Lot 50"', brand: 'Nike', colorway: 'Gris claro con cordones violetas', size: '7 US / 39', condition: 'Usado 10/10', purchaseDate: '', paidPrice: '50000', marketPrice: '50000', store: '', location: 'Caja 1', notes: '', status: 'En colección', favorite: false, uses: '0', photoSource: 'real', photoNote: '' },
  { name: "Nike Air Force 1 Low \"'82 / What The\"", brand: 'Nike', colorway: 'Negro con un pie rojo y otro azul', size: '6 US / 38', condition: 'Usado 10/10', purchaseDate: '', paidPrice: '45000', marketPrice: '45000', store: '', location: 'Caja 1', notes: '', status: 'En colección', favorite: false, uses: '0', photoSource: 'real', photoNote: '' },
];

// PC: si no hay nube (localhost / Vite), usa localStorage con el mismo formato.
// Mismas colecciones: users y sneakers. Mismo formato, mismas llaves.
function pcRead(collection: string): any[] {
  try { return JSON.parse(localStorage.getItem('mc_pc_' + collection + '_v2') || '[]'); } catch { return []; }
}
function pcWrite(collection: string, records: any[]) {
  localStorage.setItem('mc_pc_' + collection + '_v2', JSON.stringify(records));
}
function pcId() { return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;
async function api(action: string, args: Record<string, unknown>) {
  const collection = String((args as any).collection || '');
  if (supabase) {
    try {
      if (action === 'records.list') {
        const { data, error } = await supabase.from(collection).select('*');
        if (error) throw error;
        return { records: (data || []).map((r: any) => ({ id: r.id, value: r })) };
      }
      if (action === 'records.create') {
        const val: any = (args as any).value || {};
        const id = 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
        const row = { id, ...val };
        const { error } = await supabase.from(collection).insert(row);
        if (error) throw error;
        return { id };
      }
      if (action === 'records.replace') {
        const val: any = (args as any).value || {};
        const row = { id: (args as any).id, ...val };
        const { error } = await supabase.from(collection).upsert(row);
        if (error) throw error;
        return {};
      }
      if (action === 'records.delete') {
        const { error } = await supabase.from(collection).delete().eq('id', (args as any).id);
        if (error) throw error;
        return {};
      }
    } catch (e) { console.warn('Supabase fallo, uso localStorage', e); }
  }
  if (action === 'records.list') {
    return { records: pcRead(collection).map((r: any) => ({ id: r.id, value: r.value })) };
  }
  if (action === 'records.create') {
    const recs = pcRead(collection);
    const id = pcId();
    recs.push({ id, value: (args as any).value });
    pcWrite(collection, recs);
    return { id };
  }
  if (action === 'records.replace') {
    const recs = pcRead(collection);
    const idx = recs.findIndex((r: any) => r.id === (args as any).id);
    if (idx >= 0) recs[idx] = { id: (args as any).id, value: (args as any).value };
    else recs.push({ id: (args as any).id, value: (args as any).value });
    pcWrite(collection, recs);
    return {};
  }
  if (action === 'records.delete') {
    pcWrite(collection, pcRead(collection).filter((r: any) => r.id !== (args as any).id));
    return {};
  }
  return {};
}
type LogicalUser = { id: string; name: string; email: string; passwordHash: string; passwordSalt: string };
type LogicalSneaker = Sneaker & { id: string };
type LogicalStore = { users: LogicalUser[]; sneakers: LogicalSneaker[]; session: { userId: string; name: string; email: string } | null };
const normalizeEmail = (v: string) => v.trim().toLowerCase();
const normalizeUser = (id: string, v: any): LogicalUser => ({ id, name: String(v?.name || ''), email: normalizeEmail(String(v?.email || '')), passwordHash: String(v?.passwordHash || ''), passwordSalt: String(v?.passwordSalt || '') });
const normalizeSneaker = (id: string, v: any): LogicalSneaker => ({ id, ownerId: String(v?.ownerId || ''), name: String(v?.name || ''), brand: String(v?.brand || 'Nike'), colorway: String(v?.colorway || ''), size: String(v?.size || ''), condition: String(v?.condition || 'Nuevo con caja'), purchaseDate: String(v?.purchaseDate || ''), paidPrice: Number(v?.paidPrice ?? 0) || 0, marketPrice: Number(v?.marketPrice ?? 0) || 0, store: String(v?.store || ''), location: String(v?.location || ''), notes: String(v?.notes || ''), status: (['En colección', 'En venta', 'Wishlist', 'Vendido'].includes(v?.status) ? v.status : 'En colección') as Status, favorite: Boolean(v?.favorite), uses: Number(v?.uses ?? 0) || 0, photoSource: v?.photoSource === 'ai' ? 'ai' : 'real', photoNote: String(v?.photoNote || ''), photoData: String(v?.photoData || '') });
const toStoredUser = (u: LogicalUser) => ({ name: u.name, email: u.email, passwordHash: u.passwordHash, passwordSalt: u.passwordSalt });
const toStoredSneaker = (s: LogicalSneaker) => { const { id, ...rest } = s; void id; return rest; };
const storageLogico = {
  async load(): Promise<LogicalStore> {
    const [usersData, sneakersData] = await Promise.all([api('records.list', { collection: 'users' }), api('records.list', { collection: 'sneakers' })]);
    return { users: (usersData.records || []).map((r: any) => normalizeUser(r.id, r.value)), sneakers: (sneakersData.records || []).map((r: any) => normalizeSneaker(r.id, r.value)), session: null };
  },
  async loadUsers(): Promise<LogicalUser[]> { const data = await api('records.list', { collection: 'users' }); return (data.records || []).map((r: any) => normalizeUser(r.id, r.value)); },
  async loadSneakers(): Promise<LogicalSneaker[]> { const data = await api('records.list', { collection: 'sneakers' }); return (data.records || []).map((r: any) => normalizeSneaker(r.id, r.value)); },
  async createUser(value: Omit<LogicalUser, 'id'>, idempotency_key: string) { const created = await api('records.create', { collection: 'users', value: toStoredUser({ ...value, id: '' }), idempotency_key }); return normalizeUser(created?.id as string, value); },
  async replaceUser(user: LogicalUser) { await api('records.replace', { collection: 'users', id: user.id, value: toStoredUser(user) }); return user; },
  async deleteUser(id: string) { await api('records.delete', { collection: 'users', id }); },
  async createSneaker(value: Omit<LogicalSneaker, 'id'>, idempotency_key: string) { const created = await api('records.create', { collection: 'sneakers', value: toStoredSneaker({ ...value, id: '' }), idempotency_key }); return normalizeSneaker(created?.id as string, value); },
  async replaceSneaker(sneaker: LogicalSneaker) { await api('records.replace', { collection: 'sneakers', id: sneaker.id, value: toStoredSneaker(sneaker) }); return sneaker; },
  async deleteSneaker(id: string) { await api('records.delete', { collection: 'sneakers', id }); },
  async migrateLegacy(store: LogicalStore, adminId: string): Promise<number> { const unowned = store.sneakers.filter(s => !s.ownerId); for (const s of unowned) { await storageLogico.replaceSneaker({ ...s, ownerId: adminId }); } return unowned.length; },
  async ensureAdmin(store: LogicalStore): Promise<LogicalStore> {
    // LIMPIAR DUPLICADOS: si el admin aparece 2 veces con el mismo email, dejar solo el primero
    const adminsDuplicados = store.users.filter(u => normalizeEmail(u.email) === ADMIN_EMAIL);
    if (adminsDuplicados.length > 1) {
      for (const dup of adminsDuplicados.slice(1)) { try { await storageLogico.deleteUser(dup.id); } catch {} }
      store = { ...store, users: store.users.filter(u => u.id === adminsDuplicados[0].id || normalizeEmail(u.email) !== ADMIN_EMAIL) };
    }
    // También limpiar cualquier otro email duplicado (dejar el primero)
    const vistos = new Set<string>(); const unicos: LogicalUser[] = [];
    for (const u of store.users) { const em = normalizeEmail(u.email); if (vistos.has(em)) { try { await storageLogico.deleteUser(u.id); } catch {} continue; } vistos.add(em); unicos.push(u); }
    store = { ...store, users: unicos };
    const existing = store.users.find(u => normalizeEmail(u.email) === ADMIN_EMAIL);
    if (existing) {
      if (existing.name !== ADMIN_NAME || existing.passwordHash !== ADMIN_PASSWORD_HASH || existing.passwordSalt !== ADMIN_PASSWORD_SALT) {
        const fixed: LogicalUser = { ...existing, name: ADMIN_NAME, passwordHash: ADMIN_PASSWORD_HASH, passwordSalt: ADMIN_PASSWORD_SALT };
        await storageLogico.replaceUser(fixed);
        return { ...store, users: store.users.map(u => u.id === fixed.id ? fixed : u) };
      }
      return store;
    }
    const admin = await storageLogico.createUser({ name: ADMIN_NAME, email: ADMIN_EMAIL, passwordHash: ADMIN_PASSWORD_HASH, passwordSalt: ADMIN_PASSWORD_SALT }, 'user-admin-hache');
    return { ...store, users: [...store.users, admin] };
  },
};
const money = (n: number) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n || 0);
const brandStyle = (_brand: string, _colorway: string, _name = '') => ({ stripe: 'var(--accent)' });
const isAdminEmail = (email?: string | null) => normalizeEmail(email || '') === ADMIN_EMAIL;
const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
function makeSalt() { const bytes = new Uint8Array(16); crypto.getRandomValues(bytes); return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join(''); }
async function hashPassword(password: string, salt: string) { const data = new TextEncoder().encode(`${salt}:${password}`); const hash = await crypto.subtle.digest('SHA-256', data); return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join(''); }

function ShoeArt({ brand, colorway, name = '', big = false, photoData = '' }: { brand: string; colorway: string; name?: string; big?: boolean; photoData?: string }) {
  const photo = photoData || SHOE_PHOTOS[name];
  if (photo) return <div className="relative w-full overflow-hidden bg-[#F4EFE6]" style={{ aspectRatio: big ? '16 / 8' : '16 / 9' }}><img src={photo} alt={`Foto de ${name || brand}`} className="absolute inset-0 h-full w-full object-cover object-center" /><div className="absolute bottom-2 left-3 rounded-full bg-white/85 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A] [overflow-wrap:anywhere]">{colorway || 'Colorway a definir'}</div></div>;
  return <div className="flex w-full flex-col items-center justify-center gap-2 border-b border-dashed border-[var(--line)] bg-[var(--surface-2)] px-4 py-8 text-center" style={{ aspectRatio: big ? '16 / 8' : '16 / 9' }}><p className="text-sm font-black uppercase tracking-widest text-[var(--ink)]">Sin foto</p><p className="max-w-[280px] text-sm font-medium text-[var(--muted)]">Sin foto - Arrastrá una foto en Editar</p></div>;
}
function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'collection' | 'wishlist' | 'sale' | 'sold' | 'cond-new' | 'cond-good' | 'cond-mid' | 'cond-worn' | 'cond-restore' | 'fav' | 'no-photo' }) {
  const map: Record<string, string> = { neutral: 'badge-neutral', collection: 'badge-collection', wishlist: 'badge-wishlist', sale: 'badge-sale', sold: 'badge-sold', 'cond-new': 'badge-cond-new', 'cond-good': 'badge-cond-good', 'cond-mid': 'badge-cond-mid', 'cond-worn': 'badge-cond-worn', 'cond-restore': 'badge-cond-restore', fav: 'badge-fav', 'no-photo': 'badge-no-photo' };
  return <span className={`badge ${map[tone] || 'badge-neutral'}`}>{children}</span>;
}
function SecurityNotice() {
  return <section aria-labelledby="security-title" className="rounded-[22px] border-2 border-[var(--accent)] bg-[var(--surface-2)] p-5 text-[var(--ink)] shadow-[var(--shadow)]"><h2 id="security-title" className="flex items-center gap-2 font-display text-2xl leading-tight"><Lock size={22} className="shrink-0 text-[var(--accent)]" aria-hidden="true" /> Seguridad y privacidad</h2><ul className="mt-3 grid list-disc gap-2 pl-5 text-sm font-medium leading-relaxed [overflow-wrap:anywhere]"><li>Esta es una app para tu colección, no es un banco. La seguridad es básica, no es la misma que la de Instagram o tu Gmail</li><li>Por eso no uses la misma contraseña que usás para tu email o tu banco. Usá una contraseña solo para esta app</li><li>No pongas datos sensibles en la app, solo lo de las zapas: modelo, talla, precio</li><li>No compartas tu cuenta ni tu contraseña con nadie</li><li>Si usás un celu compartido, cerrá sesión cuando termines</li><li>No subas fotos donde se vea tu cara, tu casa, tu patente o documentos</li><li>Tu colección es solo tuya, otras cuentas no pueden ver tus pares</li></ul></section>;
}
const conditionTone = (c: string) => c.startsWith('Nuevo') ? 'cond-new' : c.includes('10/10') ? 'cond-good' : c.includes('9/10') ? 'cond-good' : c.includes('8/10') ? 'cond-mid' : c.includes('7/10') ? 'cond-worn' : 'cond-restore';
const statusTone = (s: Status) => s === 'En colección' ? 'collection' : s === 'Wishlist' ? 'wishlist' : s === 'En venta' ? 'sale' : 'sold';

/* ── NUEVO INICIO DE SESIÓN (desde cero, formato PC) ──
   Formulario NO controlado por React: se lee con FormData + querySelector.
   Pantalla simple y liviana. El guardado durable sigue siendo una sola
   lógica y un solo formato a través de la API de registros del deployment:
   { users: [{id, name, email, passwordHash, passwordSalt}],
     sneakers: [{id, ownerId, name, brand, colorway, size, condition,
                 purchaseDate, paidPrice, marketPrice, store, location,
                 notes, status, favorite, uses, photoSource, photoNote}],
     session: { userId, name, email } | null }  — la sesión vive solo en memoria. */
function PcLogin({ onLogin, busy, error, notice, onForgot }: { onLogin: (email: string, password: string) => Promise<void>; busy: boolean; error: string; notice: string; onForgot: () => void }) {
  const emailRef = useRef<HTMLInputElement | null>(null);
  const passRef = useRef<HTMLInputElement | null>(null);
  const [showPass, setShowPass] = useState(false);
  useEffect(() => { if (emailRef.current) emailRef.current.value = ''; if (passRef.current) passRef.current.value = ''; }, []);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    const fd = new FormData(form);
    const fromFdEmail = String(fd.get('mc-login-email') ?? '');
    const fromFdPass = String(fd.get('mc-login-pass') ?? '');
    const fromDomEmail = (form.querySelector('[name="mc-login-email"]') as HTMLInputElement | null)?.value ?? emailRef.current?.value ?? '';
    const fromDomPass = (form.querySelector('[name="mc-login-pass"]') as HTMLInputElement | null)?.value ?? passRef.current?.value ?? '';
    const email = normalizeEmail(fromFdEmail || fromDomEmail);
    const password = (fromFdPass || fromDomPass).replace(/^\s+|\s+$/g, '');
    if (passRef.current) passRef.current.value = '';
    await onLogin(email, password);
  };
  return (
    <div className="rounded-[22px] border border-[var(--line)] bg-[var(--surface-2)] p-5">
      <form onSubmit={submit} autoComplete="off" className="grid gap-3">
        <input type="text" name="prevent-autofill-username" autoComplete="username" style={{ display: 'none' }} tabIndex={-1} aria-hidden="true" />
        <input type="password" name="prevent-autofill-password" autoComplete="new-password" style={{ display: 'none' }} tabIndex={-1} aria-hidden="true" />
        <h2 className="font-display text-2xl">Iniciar sesión</h2>
        <p className="text-sm text-[var(--muted)]">Entrá a tu colección con tu email y contraseña.</p>
        <label className="text-xs font-black uppercase">Email<input ref={emailRef} type="email" name="mc-login-email" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} data-lpignore="true" data-1p-ignore="true" defaultValue="" placeholder="Email" className="mt-1 w-full rounded-xl border-2 border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2.5 normal-case text-[var(--ink)] [overflow-wrap:anywhere] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]" /></label>
        <label className="text-xs font-black uppercase">Contraseña<div className="relative"><input ref={passRef} type={showPass ? 'text' : 'password'} name="mc-login-pass" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} data-lpignore="true" data-1p-ignore="true" defaultValue="" placeholder="Contraseña" className="mt-1 w-full rounded-xl border-2 border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2.5 pr-12 normal-case text-[var(--ink)] [overflow-wrap:anywhere] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]" /><button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute bottom-2.5 right-3 text-[var(--muted)]">{showPass ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
        {error && <p role="alert" className="rounded-xl bg-[#FEF2F2] p-3 text-sm font-bold text-[#7F1D1D]">{error}</p>}
        {notice && <p role="status" className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3 text-sm font-bold [overflow-wrap:anywhere]">{notice}</p>}
        <button disabled={busy} className="rounded-full bg-[var(--accent)] px-5 py-3 font-black text-[var(--on-accent)] disabled:opacity-50">{busy ? 'Guardando...' : 'Entrar a mi colección'}</button>
        <button type="button" onClick={onForgot} className="text-sm font-bold underline">Olvidé mi contraseña</button>
      </form>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ saved: number; remaining: number; error: string | null; reloadError: string | null } | null>(null);
  const [query, setQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('Todas');
  const [condFilter, setCondFilter] = useState('Todas');
  const [sizeFilter, setSizeFilter] = useState('Todas');
  const [minPriceFilter, setMinPriceFilter] = useState('');
  const [maxPriceFilter, setMaxPriceFilter] = useState('');
  const [sort, setSort] = useState('fecha');
  const [tab, setTab] = useState<'Todos' | Status | 'Favoritos'>('Todos');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [formError, setFormError] = useState('');
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiKeyDraft, setAiKeyDraft] = useState('');
  const [aiKeySaved, setAiKeySaved] = useState('');
  const [showAiKey, setShowAiKey] = useState(false);
  const [aiEndpointDraft, setAiEndpointDraft] = useState('');
  const [aiEndpointSaved, setAiEndpointSaved] = useState('');
  const [aiModel, setAiModel] = useState('');
  const [aiStatus, setAiStatus] = useState('');
  const [aiTesting, setAiTesting] = useState(false);
  const [selected, setSelected] = useState<RecordItem | null>(null);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [notice, setNotice] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminNotice, setAdminNotice] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminTarget, setAdminTarget] = useState<UserRecord | null>(null);
  const [adminAction, setAdminAction] = useState<'name' | 'email' | 'password' | 'delete' | null>(null);
  const [adminNameDraft, setAdminNameDraft] = useState('');
  const [adminEmailDraft, setAdminEmailDraft] = useState('');
  const [adminNewPassword, setAdminNewPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [showAdminNewPassword, setShowAdminNewPassword] = useState(false);
  const [showAdminConfirmPassword, setShowAdminConfirmPassword] = useState(false);
  const [adminBusy, setAdminBusy] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [showNewUserPassword, setShowNewUserPassword] = useState(false);
  const [createUserBusy, setCreateUserBusy] = useState(false);
  const isAdmin = !!currentUser && isAdminEmail(currentUser.email);

  useEffect(() => { document.title = 'Mi coleccion'; }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { if (adminOpen && !isAdmin) { setAdminTarget(null); setAdminAction(null); } }, [adminOpen, isAdmin]);

  async function loadUsers(): Promise<UserRecord[]> {
    const logical = await storageLogico.loadUsers();
    const items = logical.map(u => ({ id: u.id, value: { name: u.name, email: u.email, passwordHash: u.passwordHash, passwordSalt: u.passwordSalt } }));
    setUsers(items);
    return items;
  }
  async function reloadRecordsFor(userId: string) {
    const logical = await storageLogico.loadSneakers();
    const items = logical.map(s => ({ id: s.id, value: { ...EMPTY, ...toStoredSneaker(s), ownerId: s.ownerId } as Sneaker })).filter((x: RecordItem) => x.value.ownerId === userId);
    setRecords(items);
    if (selected) setSelected(items.find((x: RecordItem) => x.id === selected.id) || null);
    return items;
  }
  async function claimLegacyFor(userId: string, totalUsers: number) {
    if (totalUsers !== 1) return 0;
    const store = await storageLogico.load();
    return storageLogico.migrateLegacy(store, userId);
  }
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        let store = await storageLogico.load();
        store = await storageLogico.ensureAdmin(store);
        if (cancelled) return;
        setUsers(store.users.map(u => ({ id: u.id, value: { name: u.name, email: u.email, passwordHash: u.passwordHash, passwordSalt: u.passwordSalt } })));
        const admin = store.users.find(u => normalizeEmail(u.email) === ADMIN_EMAIL);
        if (admin) {
          await storageLogico.migrateLegacy(store, admin.id);
          const freshSneakers = await storageLogico.loadSneakers();
          // SOLO pares SIN dueño se le dan al admin, nunca robar los de otros usuarios
          for (const s of freshSneakers) {
            if (!s.ownerId) {
              await storageLogico.replaceSneaker({ ...s, ownerId: admin.id });
            }
          }
          const misPares = (await storageLogico.loadSneakers()).filter(s => s.ownerId === admin.id);
          if (!misPares.length) {
            for (const row of EXAMPLES) {
              await storageLogico.createSneaker(toSneaker(row, admin.id) as Omit<LogicalSneaker, 'id'>, `ejemplo-${admin.id}-${row.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`);
            }
          }
        }
      } catch { /* El login queda disponible aunque el arranque falle. */ }
      if (!cancelled) setAuthLoading(false);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sizes = useMemo(() => [...new Set(records.map(r => r.value.size))].sort(), [records]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = records.filter(r => {
      if (tab !== 'Todos' && tab !== 'Favoritos' && r.value.status !== tab) return false;
      if (tab === 'Favoritos' && !r.value.favorite) return false;
      if (brandFilter !== 'Todas' && r.value.brand !== brandFilter) return false;
      if (condFilter !== 'Todas' && r.value.condition !== condFilter) return false;
      if (sizeFilter !== 'Todas' && r.value.size !== sizeFilter) return false;
      if (isValidOptionalNumber(minPriceFilter) && minPriceFilter.trim() !== '' && r.value.marketPrice < parseOptionalNumber(minPriceFilter)) return false;
      if (isValidOptionalNumber(maxPriceFilter) && maxPriceFilter.trim() !== '' && r.value.marketPrice > parseOptionalNumber(maxPriceFilter)) return false;
      if (q && ![r.value.name, r.value.brand, r.value.colorway].join(' ').toLowerCase().includes(q)) return false;
      return true;
    });
    list = [...list].sort((a, b) => sort === 'precio' ? b.value.marketPrice - a.value.marketPrice : sort === 'nombre' ? a.value.name.localeCompare(b.value.name, 'es') : sort === 'usados' ? b.value.uses - a.value.uses : String(b.value.purchaseDate || '').localeCompare(String(a.value.purchaseDate || '')));
    return list;
  }, [records, query, brandFilter, condFilter, sizeFilter, minPriceFilter, maxPriceFilter, sort, tab]);
  const stats = useMemo(() => {
    const collection = records.filter(r => r.value.status === 'En colección');
    const byBrand = new Map<string, number>();
    records.forEach(r => byBrand.set(r.value.brand, (byBrand.get(r.value.brand) || 0) + 1));
    return { total: collection.length, value: collection.reduce((s, r) => s + r.value.marketPrice, 0), spent: collection.reduce((s, r) => s + r.value.paidPrice, 0), wishlist: records.filter(r => r.value.status === 'Wishlist').length, forSale: records.filter(r => r.value.status === 'En venta').length, mostUsed: [...records].sort((a, b) => b.value.uses - a.value.uses)[0], byBrand: [...byBrand.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4) };
  }, [records]);
  function resetCollectionUi() { setRecords([]); setSelected(null); setQuery(''); setBrandFilter('Todas'); setCondFilter('Todas'); setSizeFilter('Todas'); setMinPriceFilter(''); setMaxPriceFilter(''); setTab('Todos'); setResult(null); setNotice(''); }

  async function handleLoginFromPc(email: string, password: string) {
    setAuthError(''); setAuthNotice('');
    if (!isValidEmail(email) || !password) { setAuthError('Email o contraseña incorrectos'); return; }
    setAuthBusy(true);
    try {
      const freshUsers = await loadUsers();
      const found = freshUsers.find(u => u.value.email === email);
      if (!found || !found.value.passwordSalt || !found.value.passwordHash) { setAuthError('Email o contraseña incorrectos'); setAuthBusy(false); return; }
      const attempt = await hashPassword(password, found.value.passwordSalt);
      if (attempt !== found.value.passwordHash) { setAuthError('Email o contraseña incorrectos'); setAuthBusy(false); return; }
      const me: AuthUser = { id: found.id, name: found.value.name, email: found.value.email };
      setCurrentUser(me);
      await claimLegacyFor(me.id, freshUsers.length);
      setLoading(true);
      await reloadRecordsFor(me.id);
      // SOLO ADMIN recibe los 6 de ejemplo, y solo una vez. Los demas usuarios nuevos empiezan en 0.
      if (isAdminEmail(me.email)) {
        const misParesAlEntrar = (await storageLogico.loadSneakers()).filter(s => s.ownerId === me.id);
        if (!misParesAlEntrar.length) {
          for (const row of EXAMPLES) {
            await storageLogico.createSneaker(toSneaker(row, me.id) as Omit<LogicalSneaker, 'id'>, `ejemplo-${me.id}-${row.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${Date.now()}`);
          }
          await reloadRecordsFor(me.id);
        }
      }
      setLoading(false);
      setAuthNotice(`Hola, ${me.name}.`);
    } catch (err) { setAuthError('Email o contraseña incorrectos'); }
    setAuthBusy(false);
  }
  function handleLogout() { setShowLogoutConfirm(true); }
  function confirmLogout() {
    setShowLogoutConfirm(false);
    setCurrentUser(null); setAdminOpen(false); setAdminTarget(null); setAdminAction(null); setAdminNotice(''); setAdminError(''); resetCollectionUi(); setAuthError(''); setAuthNotice('Cerraste sesión. Volvé cuando quieras.');
  }
  function openAdd() { if (!currentUser) return; setEditing(null); setForm({ ...EMPTY, purchaseDate: new Date().toISOString().slice(0, 10) }); setFormError(''); setFormOpen(true); }
  function openEdit(item: RecordItem) { setEditing(item); setForm(toFormState(item.value)); setFormError(''); setSelected(null); setFormOpen(true); }
  async function saveForm(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) return;
    if (!form.name.trim()) { setFormError('Poné el nombre o modelo para guardar el par.'); return; }
    if (!isValidOptionalNumber(form.paidPrice)) { setFormError('El precio pagado debe ser un número válido, o dejalo vacío.'); return; }
    if (!isValidOptionalNumber(form.marketPrice)) { setFormError('El precio actual debe ser un número válido, o dejalo vacío.'); return; }
    if (!isValidOptionalNumber(form.uses)) { setFormError('Las veces usado deben ser un número válido, o dejalo vacío.'); return; }
    if (form.size.trim() !== '' && !/^\d+([.,]\d+)?\s*(US)?(\s*\/\s*\d+([.,]\d+)?)?$/i.test(form.size.trim())) { setFormError('La talla debe ser un número válido, como 6.5 US / 38.5, o dejala vacía.'); return; }
    setBusy(true); setFormError('');
    try {
      const value = toSneaker(form, editing ? editing.value.ownerId : currentUser.id);
      if (editing) await storageLogico.replaceSneaker({ ...value, id: editing.id });
      else await storageLogico.createSneaker(value as Omit<LogicalSneaker, 'id'>, `sneaker-${currentUser.id}-${Date.now()}`);
      await reloadRecordsFor(currentUser.id); setFormOpen(false); setNotice(editing ? 'Par actualizado.' : 'Par agregado a tu colección.');
    } catch (err) { setFormError('Guardando... Revisá los datos e intentá de nuevo.'); }
    setBusy(false);
  }
  async function createRow(row: FormState) { if (!currentUser) return; await storageLogico.createSneaker(toSneaker(row, currentUser.id) as Omit<LogicalSneaker, 'id'>, `ejemplo-${currentUser.id}-${row.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}`); }
  async function loadExamples() {
    if (!currentUser) return;
    const rows = EXAMPLES.filter(ex => !records.some(r => r.value.name === ex.name));
    if (!rows.length) { setNotice('Los 6 pares ya están en tu colección.'); return; }
    setBusy(true); let saved = 0; let error: string | null = null;
    try { for (const row of rows) { await createRow(row); saved += 1; } } catch (e) { error = 'Guardando... Intentá de nuevo.'; }
    let reloadError: string | null = null;
    try { await reloadRecordsFor(currentUser.id); } catch (e) { reloadError = 'Guardando... Intentá de nuevo.'; }
    setResult({ saved, remaining: rows.length - saved, error, reloadError }); setBusy(false);
  }
  async function toggleFavorite(item: RecordItem) { if (!currentUser) return; setBusy(true); try { await storageLogico.replaceSneaker({ ...item.value, id: item.id, favorite: !item.value.favorite, ownerId: item.value.ownerId || currentUser.id }); await reloadRecordsFor(currentUser.id); } catch (e) { setNotice('Guardando... Intentá de nuevo.'); } setBusy(false); }
  async function addUse(item: RecordItem) { if (!currentUser) return; setBusy(true); try { await storageLogico.replaceSneaker({ ...item.value, id: item.id, uses: item.value.uses + 1, ownerId: item.value.ownerId || currentUser.id }); await reloadRecordsFor(currentUser.id); setNotice('Sumaste un uso. ¡A rotar la colección!'); } catch { setNotice('Guardando... Intentá de nuevo.'); } setBusy(false); }   async function removeUse(item: RecordItem) { if (!currentUser) return; if ((item.value.uses || 0) <= 0) { setNotice('Este par ya está en 0 usos, no se puede bajar más.'); return; } setBusy(true); try { await storageLogico.replaceSneaker({ ...item.value, id: item.id, uses: Math.max(0, item.value.uses - 1), ownerId: item.value.ownerId || currentUser.id }); await reloadRecordsFor(currentUser.id); setNotice('Bajaste un uso.'); } catch { setNotice('Guardando... Intentá de nuevo.'); } setBusy(false); }
  async function duplicate(item: RecordItem) { if (!currentUser) return; setBusy(true); try { await storageLogico.createSneaker({ ...item.value, name: `${item.value.name} (copia)`, favorite: false, ownerId: currentUser.id } as Omit<LogicalSneaker, 'id'>, `dup-${item.id}-${Date.now()}`); await reloadRecordsFor(currentUser.id); setSelected(null); setNotice('Par duplicado. Editá la copia con sus datos reales.'); } catch { setNotice('Guardando... Intentá de nuevo.'); } setBusy(false); }
  async function remove(item: RecordItem) { if (!currentUser) return; setBusy(true); try { await storageLogico.deleteSneaker(item.id); await reloadRecordsFor(currentUser.id); setSelected(null); setConfirmDelete(false); setNotice('Par eliminado de la colección.'); } catch { setNotice('Guardando... Intentá de nuevo.'); } setBusy(false); }
  async function openAdminPanel() {
    const verified = isAdminEmail(currentUser?.email);
    if (!verified) { setAdminOpen(true); setAdminError('No tenés permiso'); setAdminNotice(''); setAdminTarget(null); setAdminAction(null); return; }
    setAdminError(''); setAdminNotice(''); setAdminTarget(null); setAdminAction(null); setAdminOpen(true);
    try { await loadUsers(); } catch (e) { setAdminError('Guardando... Intentá de nuevo.'); }
  }
  function openAdminAction(user: UserRecord, action: 'name' | 'email' | 'password' | 'delete') {
    if (!isAdminEmail(currentUser?.email)) { setAdminError('No tenés permiso'); setAdminTarget(null); setAdminAction(null); return; }
    setAdminTarget(user); setAdminAction(action); setAdminError(''); setAdminNotice('');
    setAdminNameDraft(user.value.name); setAdminEmailDraft(user.value.email);
    setAdminNewPassword(''); setAdminConfirmPassword(''); setShowAdminNewPassword(false); setShowAdminConfirmPassword(false);
  }
  function closeAdminAction() { setAdminTarget(null); setAdminAction(null); setAdminError(''); setAdminNewPassword(''); setAdminConfirmPassword(''); }
  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    if (!isAdminEmail(currentUser?.email)) { setAdminError('No tenés permiso'); return; }
    const name = newUserName.trim();
    const email = normalizeEmail(newUserEmail);
    setAdminError(''); setAdminNotice('');
    if (!name) { setAdminError('Escribí el nombre del nuevo usuario.'); return; }
    if (!isValidEmail(email)) { setAdminError('Escribí un Gmail válido.'); return; }
    if (newUserPassword.length < 6) { setAdminError('La contraseña debe tener mínimo 6 caracteres.'); return; }
    setCreateUserBusy(true);
    try {
      const fresh = await loadUsers();
      if (fresh.some(u => normalizeEmail(u.value.email) === email)) { setAdminError('Ese Gmail ya está registrado. Usá otro Gmail.'); setCreateUserBusy(false); return; }
      const salt = makeSalt();
      const passwordHash = await hashPassword(newUserPassword, salt);
      await storageLogico.createUser({ name, email, passwordHash, passwordSalt: salt }, `user-${email.replace(/[^a-z0-9]+/g, '-')}`);
      await loadUsers();
      setNewUserName(''); setNewUserEmail(''); setNewUserPassword(''); setShowNewUserPassword(false);
      setAdminNotice(`Usuario creado: ${name} (${email}). Ya puede iniciar sesión. Empieza con 0 pares.`);
    } catch (err) { setAdminError('Guardando... Intentá de nuevo.'); }
    setCreateUserBusy(false);
  }
  async function saveAdminName() {
    if (!isAdminEmail(currentUser?.email)) { setAdminError('No tenés permiso'); return; }
    if (!adminTarget) return;
    const name = adminNameDraft.trim();
    if (!name) { setAdminError('Escribí un nombre para guardar.'); return; }
    setAdminBusy(true); setAdminError('');
    try {
      await storageLogico.replaceUser({ ...adminTarget.value, id: adminTarget.id, name });
      const fresh = await loadUsers();
      const updated = fresh.find(u => u.id === adminTarget.id);
      if (updated && currentUser && updated.id === currentUser.id) setCurrentUser({ id: updated.id, name: updated.value.name, email: updated.value.email });
      setAdminNotice('Nombre actualizado.'); closeAdminAction();
    } catch (e) { setAdminError('Guardando... Intentá de nuevo.'); }
    setAdminBusy(false);
  }
  async function saveAdminEmail() {
    if (!isAdminEmail(currentUser?.email)) { setAdminError('No tenés permiso'); return; }
    if (!adminTarget) return;
    const email = normalizeEmail(adminEmailDraft);
    if (!isValidEmail(email)) { setAdminError('Escribí un Gmail válido.'); return; }
    setAdminBusy(true); setAdminError('');
    try {
      const fresh = await loadUsers();
      if (fresh.some(u => u.id !== adminTarget.id && normalizeEmail(u.value.email) === email)) { setAdminError('Ese Gmail ya está registrado. Usá otro Gmail.'); setAdminBusy(false); return; }
      await storageLogico.replaceUser({ ...adminTarget.value, id: adminTarget.id, email });
      const after = await loadUsers();
      const updated = after.find(u => u.id === adminTarget.id);
      if (updated && currentUser && updated.id === currentUser.id) setCurrentUser({ id: updated.id, name: updated.value.name, email: updated.value.email });
      setAdminNotice('Gmail actualizado.'); closeAdminAction();
    } catch (e) { setAdminError('Guardando... Intentá de nuevo.'); }
    setAdminBusy(false);
  }
  async function saveAdminPassword() {
    if (!isAdminEmail(currentUser?.email)) { setAdminError('No tenés permiso'); return; }
    if (!adminTarget) return;
    if (adminNewPassword.length < 6) { setAdminError('La contraseña nueva debe tener mínimo 6 caracteres.'); return; }
    if (adminNewPassword !== adminConfirmPassword) { setAdminError('Las contraseñas nuevas no coinciden.'); return; }
    setAdminBusy(true); setAdminError('');
    try {
      const salt = makeSalt();
      const passwordHash = await hashPassword(adminNewPassword, salt);
      await storageLogico.replaceUser({ ...adminTarget.value, id: adminTarget.id, passwordHash, passwordSalt: salt });
      await loadUsers();
      setAdminNotice('Contraseña actualizada.'); closeAdminAction();
    } catch (e) { setAdminError('Guardando... Intentá de nuevo.'); }
    setAdminBusy(false);
  }
  async function deleteAdminUser() {
    if (!isAdminEmail(currentUser?.email)) { setAdminError('No tenés permiso'); return; }
    if (!adminTarget) return;
    if (normalizeEmail(adminTarget.value.email) === ADMIN_EMAIL) { setAdminError('No se puede eliminar la cuenta admin.'); return; }
    setAdminBusy(true); setAdminError('');
    try {
      const allSneakers = await storageLogico.loadSneakers();
      const owned = allSneakers.filter(s => s.ownerId === adminTarget.id);
      for (const s of owned) { await storageLogico.deleteSneaker(s.id); }
      await storageLogico.deleteUser(adminTarget.id);
      await loadUsers();
      setAdminNotice('Cuenta eliminada junto con su colección.'); closeAdminAction();
    } catch (e) { setAdminError('Guardando... Intentá de nuevo.'); }
    setAdminBusy(false);
  }
  const profit = (r: RecordItem) => r.value.marketPrice - r.value.paidPrice;
  const buildAiRequestUrl = (endpoint: string, key: string) => `${endpoint.trim()}${endpoint.includes('?') ? '&' : '?'}key=${encodeURIComponent(key)}`;
  const saveAiKey = () => { if (!aiKeyDraft.trim()) { setAiStatus('Pegá tu API Key antes de guardarla.'); return; } setAiKeySaved(aiKeyDraft.trim()); setAiKeyDraft(''); setShowAiKey(false); setAiStatus('Clave guardada en esta pestaña. Solo se muestran los últimos 4 caracteres.'); };
  const clearAiKey = () => { setAiKeySaved(''); setAiKeyDraft(''); setShowAiKey(false); setAiStatus('Clave borrada.'); };
  const saveAiEndpoint = () => { if (!aiEndpointDraft.trim()) { setAiStatus('Pegá el endpoint completo antes de guardarlo.'); return; } if (!aiEndpointDraft.trim().toLowerCase().startsWith('http')) { setAiStatus('El endpoint debe empezar con http y ser la dirección completa que te dio Google AI Studio.'); return; } setAiEndpointSaved(aiEndpointDraft.trim()); setAiStatus('Endpoint guardado. La app usará exactamente ese endpoint.'); };
  async function testAiConnection() {
    if (!aiKeySaved || !aiEndpointSaved) { setAiStatus('Faltan la clave o el endpoint. Guardalos primero y después probá la conexión.'); setAiPanelOpen(true); return; }
    setAiTesting(true); setAiStatus('Probando conexión…');
    try {
      const res = await fetch(buildAiRequestUrl(aiEndpointSaved, aiKeySaved), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: 'Prueba de conexión' }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error('La prueba no respondió como se esperaba.');
      setAiStatus('Conexión exitosa. La clave y el endpoint respondieron correctamente.');
    } catch (e) { setAiStatus(e instanceof Error ? `La prueba no respondió: ${e.message}` : 'La prueba no respondió. Intentá de nuevo.'); }
    setAiTesting(false);
  }
  const inputCls = "mt-1 w-full rounded-xl border-2 border-[var(--input-border)] bg-[var(--input-bg)] px-3 py-2.5 normal-case text-[var(--ink)] [overflow-wrap:anywhere] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]";
  const isOnlyAccount = currentUser ? users.length <= 1 : users.length === 0;

  return <div data-safe-area-inset-root className="min-h-screen bg-[var(--bg)] text-[var(--ink)]" style={{ boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)' }}>
      {/* CELULAR: botones grandes, sin zoom, todo tactil */}
      <style>{`@media (max-width: 640px) { input, select, textarea { font-size: 16px !important; min-height: 48px; } button, a { min-height: 44px; } img { max-width: 100%; height: auto; } } html { -webkit-text-size-adjust: 100%; } body { overflow-x: hidden; }`}</style>
    {!currentUser ? <>
      <header data-safe-area-sticky-top className="sticky z-30 border-b border-[var(--line)] bg-[var(--header-bg)] text-[var(--header-ink)]" style={{ top: 'var(--safe-area-inset-top)' }}>
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-3 px-3 py-3 sm:px-6">
          <div className="flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent)] text-[var(--on-accent)]"><Footprints size={24} /></span><div><p className="font-display text-lg leading-none sm:text-2xl">MI COLECCIÓN</p><p className="text-[11px] font-bold uppercase tracking-[.22em] text-[var(--muted)]">de zapatillas</p></div></div>
          <div className="ml-auto flex items-center gap-2"><button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-pressed={theme === 'dark'} aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-3 text-sm font-extrabold text-[var(--ink)] transition hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}<span className="hidden sm:inline">{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span></button></div>
        </div>
      </header>
      <main className="mx-auto max-w-[1020px] overflow-x-clip px-3 pb-16 pt-6 sm:px-6">
        <section className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)]">
          <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <p className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-2)] px-3 py-1 text-xs font-black text-[var(--on-accent-2)]"><Sparkles size={14} /> TU COLECCIÓN, SOLO TUYA</p>
              <h1 className="mt-3 font-display text-[clamp(2.4rem,6vw,4rem)] leading-[.9]">Cada par tiene<br />su lugar.</h1>
              <p className="mt-3 max-w-md text-sm font-medium text-[var(--muted)]">Iniciá sesión para ver tu colección. Cada usuario ve solo sus propios pares.</p>
              <p className="mt-4 flex items-start gap-2 text-xs font-medium text-[var(--muted)]"><ShieldCheck size={16} className="mt-0.5 shrink-0" /><span>Tu contraseña se guarda solo en una versión protegida, nunca en texto visible. No se muestra en ningún lado de la app.</span></p>
              {authLoading && <p className="mt-4 text-sm font-bold">Cargando cuentas…</p>}
            </div>
            <PcLogin onLogin={handleLoginFromPc} busy={authBusy || authLoading} error={authError} notice={authNotice} onForgot={() => setAuthNotice('¿Olvidaste tu contraseña? Por ahora no se puede recuperar desde acá.')} />
          </div>
        </section>
        <div className="mt-4"><SecurityNotice /></div>
        <p className="mt-4 text-center text-xs font-bold text-[var(--muted)]">Cada cuenta tiene su propia colección.</p>
        <p className="mt-2 text-center text-xs font-medium text-[var(--muted)]">Un único sistema, sin archivo suelto: guardado lógico único con users y sneakers con los mismos campos y el mismo formato, siempre, solo en la API de registros del deployment. Si el guardado tarda, verás “Guardando…” y se reintenta solo.</p>
      </main>
    </> : <>
    <header data-safe-area-sticky-top className="sticky z-30 border-b border-[var(--line)] bg-[var(--header-bg)] text-[var(--header-ink)]" style={{ top: 'var(--safe-area-inset-top)' }}>
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-3 px-3 py-3 sm:px-6">
        <div className="flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--accent)] text-[var(--on-accent)]"><Footprints size={24} /></span><div><p className="font-display text-lg leading-none sm:text-2xl">MI COLECCIÓN</p><p className="text-[11px] font-bold uppercase tracking-[.22em] text-[var(--muted)]">de zapatillas</p></div></div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-2)] px-3 py-2 text-xs font-black text-[var(--ink)] [overflow-wrap:anywhere]"><UserIcon size={14} /> Hola, {currentUser.name}</span>
          <span className="hidden rounded-full bg-[var(--surface-2)] px-3 py-2 text-xs font-bold text-[var(--ink)] sm:block">{records.length} pares guardados</span>
          <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-pressed={theme === 'dark'} aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-3 text-sm font-extrabold text-[var(--ink)] transition hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}<span className="hidden sm:inline">{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span></button>
          
          <button onClick={() => setSecurityOpen(true)} className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2.5 text-xs font-black text-[var(--ink)] transition hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"><Lock size={15} /> Seguridad y privacidad</button>
          <button onClick={openAdd} className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-black text-[var(--on-accent)] transition hover:bg-[var(--accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"><Plus /> Agregar par</button>
          {isAdmin && <button onClick={openAdminPanel} className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm font-black text-[var(--ink)] transition hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"><ShieldCheck size={16} /> Panel Admin</button>}
          <button onClick={handleLogout} className="flex items-center gap-2 rounded-full border border-[var(--danger)] px-4 py-3 text-sm font-black text-[var(--danger)] transition hover:bg-[var(--surface-2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"><LogOut size={16} /> Cerrar sesión</button>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-[1280px] overflow-x-clip px-3 pb-20 pt-4 sm:px-6 sm:pt-6">
      <section className="fade-in grid gap-3 lg:grid-cols-[1.35fr_.65fr]">
        <div className="overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow)]">
          <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
            <div><p className="mb-2 inline-flex items-center gap-1 rounded-full bg-[var(--accent-2)] px-3 py-1 text-xs font-black text-[var(--on-accent-2)]"><Sparkles size={14} /> TU COLECCIÓN, SOLO TUYA</p><h1 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[.9]">Hola, {currentUser.name}.<br />Cada par tiene<br />su lugar.</h1><p className="mt-3 max-w-md text-sm font-medium text-[var(--muted)]">Buscá, filtrá y encontrá en segundos dónde está cada par, cuánto vale y cuándo lo usaste por última vez. Esta es solo tu colección.</p></div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4"><div className="rounded-2xl bg-[var(--ink)] p-3 text-[var(--bg)]"><p className="text-[10px] font-bold uppercase tracking-widest opacity-70">En colección</p><p className="font-display text-3xl">{stats.total}</p></div><div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-3 text-[var(--ink)]"><p className="text-[10px] font-bold uppercase tracking-widest opacity-70">Valor total</p><p className="font-display text-xl leading-tight">{money(stats.value)}</p></div><div className="rounded-2xl bg-[var(--accent)] p-3 text-[var(--on-accent)]"><p className="text-[10px] font-bold uppercase tracking-widest">Wishlist</p><p className="font-display text-3xl">{stats.wishlist}</p></div><div className="rounded-2xl bg-[var(--accent-2)] p-3 text-[var(--on-accent-2)]"><p className="text-[10px] font-bold uppercase tracking-widest">En venta</p><p className="font-display text-3xl">{stats.forSale}</p></div></div>
          </div>
          <div className="ticket flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--line)] px-5 py-3 text-xs font-bold sm:px-7"><span>Total pares: <b>{records.length}</b></span><span>Total gastado: <b>{money(stats.spent)}</b></span><span className="inline-flex items-center gap-1"><Flame size={14} className="text-[var(--accent)]" /> Más usado: <b>{stats.mostUsed ? `${stats.mostUsed.value.name} · ${stats.mostUsed.value.uses} usos` : 'Todavía no hay registros'}</b></span><span>Por marca: {stats.byBrand.length ? stats.byBrand.map(([b, n]) => `${b} ${n}`).join(' · ') : 'Sin datos'}</span></div>
        </div>
        <aside className="rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-5 text-[var(--ink)] shadow-[var(--shadow)] sm:p-6"><p className="text-xs font-black uppercase tracking-[.22em] text-[var(--accent)]">Tu colección</p><h2 className="mt-2 font-display text-3xl leading-none">Hola, {currentUser.name}</h2><p className="mt-3 flex items-center gap-1.5 text-sm text-[var(--muted)] [overflow-wrap:anywhere]"><Mail size={14} /> {currentUser.email}</p><p className="mt-2 text-sm text-[var(--muted)]">Solo vos ves estos pares. Agregá, editá o vendé cuando quieras.</p><p className="mt-3 rounded-2xl bg-[var(--surface-2)] p-3 text-sm font-bold">Total pares: {records.length} · Total gastado: {money(stats.spent)}</p>
          {isOnlyAccount ? <><button disabled={busy} onClick={loadExamples} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 font-black text-[var(--on-accent)] transition hover:bg-[var(--accent-hover)] disabled:opacity-50">{busy ? 'Cargando…' : 'Cargar mis 6 pares'} <ArrowRight size={18} /></button><p className="mt-3 text-center text-[11px] text-[var(--muted)]">Precios en pesos argentinos · Talles US</p></> : <><button onClick={openAdd} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 font-black text-[var(--on-accent)] transition hover:bg-[var(--accent-hover)]">Agregar mi primer par <ArrowRight size={18} /></button><p className="mt-3 text-center text-[11px] text-[var(--muted)]">Tu colección empieza vacía, solo para vos.</p></>}
        </aside>
      </section>
      {busy && <div role="status" className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm font-bold">Guardando...</div>}
      {authNotice && <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--accent-2)] px-4 py-3 text-sm font-bold text-[var(--on-accent-2)]"><span>{authNotice}</span><button onClick={() => setAuthNotice('')} aria-label="Cerrar aviso"><X size={18} /></button></div>}
      {notice && <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--accent-2)] px-4 py-3 text-sm font-bold text-[var(--on-accent-2)]"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Cerrar aviso"><X size={18} /></button></div>}
      {result && <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 text-sm text-[var(--ink)]"><b>Pares guardados: {result.saved}</b> · Pendientes: {result.remaining}{result.error && <p className="mt-1 font-bold">Estado: {result.error}</p>}{result.reloadError && <p className="font-bold">Al recargar: {result.reloadError}</p>}<button className="mt-2 font-black underline" onClick={() => setResult(null)}>Cerrar</button></div>}
      <nav className="mt-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar" aria-label="Secciones de la colección">
        {(['Todos', ...STATUSES, 'Favoritos'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-extrabold transition ${tab === t ? 'border-transparent bg-[var(--filter-active-bg)] text-[var(--filter-active-ink)]' : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]'}`}>{t === 'Todos' ? 'Todos los pares' : t}</button>)}
      </nav>
      <section className="mt-4 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-3 text-[var(--ink)] shadow-[var(--shadow)] sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="flex flex-1 items-center gap-2 rounded-full border border-[var(--input-border)] bg-[var(--input-bg)] px-4 py-3"><Search size={20} /><span className="sr-only">Buscar</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar por nombre, marca o colorway…" className="w-full bg-transparent outline-none" /></label>
          <div className="flex items-center gap-2"><button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm font-extrabold">Filtros <ChevronDown className={showFilters ? 'rotate-180' : ''} /></button><div className="flex rounded-full border border-[var(--line)] bg-[var(--surface-2)] p-1"><button onClick={() => setView('grid')} aria-label="Vista de grilla" className={`rounded-full p-2 ${view === 'grid' ? 'bg-[var(--filter-active-bg)] text-[var(--filter-active-ink)]' : 'text-[var(--ink)]'}`}><LayoutGrid size={18} /></button><button onClick={() => setView('list')} aria-label="Vista de lista" className={`rounded-full p-2 ${view === 'list' ? 'bg-[var(--filter-active-bg)] text-[var(--filter-active-ink)]' : 'text-[var(--ink)]'}`}><List size={18} /></button></div></div>
        </div>
        {showFilters && <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-black uppercase">Marca<select value={brandFilter} onChange={e => setBrandFilter(e.target.value)} className={inputCls}><option>Todas</option>{BRANDS.map(b => <option key={b}>{b}</option>)}</select></label>
          <label className="text-xs font-black uppercase">Condición<select value={condFilter} onChange={e => setCondFilter(e.target.value)} className={inputCls}><option>Todas</option>{CONDITIONS.map(b => <option key={b}>{b}</option>)}</select></label>
          <label className="text-xs font-black uppercase">Talla<select value={sizeFilter} onChange={e => setSizeFilter(e.target.value)} className={inputCls}><option>Todas</option>{sizes.map(b => <option key={b}>{b}</option>)}</select></label>
          <label className="text-xs font-black uppercase">Ordenar por<select value={sort} onChange={e => setSort(e.target.value)} className={inputCls}><option value="fecha">Fecha de compra</option><option value="precio">Precio de mercado</option><option value="nombre">Nombre</option><option value="usados">Más usados</option></select></label>
          <label className="text-xs font-black uppercase">Precio de mercado mínimo<input type="text" inputMode="decimal" placeholder="Ej: 100000" value={minPriceFilter} onFocus={selectAllText} onChange={e => setMinPriceFilter(e.target.value)} className={inputCls} /></label>
          <label className="text-xs font-black uppercase">Precio de mercado máximo<input type="text" inputMode="decimal" placeholder="Ej: 300000" value={maxPriceFilter} onFocus={selectAllText} onChange={e => setMaxPriceFilter(e.target.value)} className={inputCls} /></label>
        </div>}
        <p className="mt-3 px-1 text-xs font-bold text-[var(--muted)]">{filtered.length} {filtered.length === 1 ? 'par encontrado' : 'pares encontrados'} · Capacidad: hasta 1.000 registros guardados en total.</p>
      </section>
      {loading ? <p className="mt-10 text-center font-bold">Cargando tu colección…</p> : filtered.length === 0 ? <section className="mt-8 rounded-[28px] border border-dashed border-[var(--input-border)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow)]"><Package className="mx-auto" size={44} /><h2 className="mt-3 font-display text-3xl">No tenés pares todavía</h2><p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">Tu colección está vacía. Agregá tu primer par para empezar a armar tu rotación.</p><button onClick={openAdd} className="mt-5 rounded-full bg-[var(--ink)] px-6 py-3 font-black text-[var(--bg)]">Agregar mi primer par</button></section> : view === 'grid' ? <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(item => <article key={item.id} className="group overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow)] transition duration-200 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-[var(--shadow-hover)]"><div className="h-1.5 w-full" style={{ background: brandStyle(item.value.brand, item.value.colorway, item.value.name).stripe }} aria-hidden="true" /><button onClick={() => { setSelected(item); setConfirmDelete(false); }} className="block w-full text-left"><ShoeArt brand={item.value.brand} colorway={item.value.colorway} name={item.value.name} photoData={item.value.photoData || ''} /><div className="p-4"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-[11px] font-black uppercase tracking-widest text-[var(--accent)]">{item.value.brand}</p><h3 className="font-display text-xl leading-tight [overflow-wrap:anywhere]">{item.value.name}</h3><p className="mt-1 text-xs font-medium text-[var(--muted)] [overflow-wrap:anywhere]">{item.value.colorway}</p></div><span className={item.value.favorite ? 'text-[var(--accent)]' : 'text-[var(--muted)] opacity-50'}><Star size={22} fill={item.value.favorite ? 'currentColor' : 'none'} /></span></div><div className="mt-3 flex flex-wrap gap-1.5"><Badge tone={conditionTone(item.value.condition) as any}>{item.value.condition}</Badge><Badge tone={statusTone(item.value.status) as any}>{item.value.status}</Badge><Badge>Talle {item.value.size}</Badge>{!SHOE_PHOTOS[item.value.name] && <Badge tone="no-photo">Sin foto</Badge>}{item.value.photoNote && <Badge>📸 {item.value.photoNote}</Badge>}</div><div className="mt-4 flex items-end justify-between gap-2 border-t border-dashed border-[var(--line)] pt-3"><div><p className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">Mercado</p><p className="font-display text-2xl">{money(item.value.marketPrice)}</p></div><span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-xs font-bold"><MapPin size={13} /> <span className="[overflow-wrap:anywhere]">{item.value.location}</span></span></div></div></button><div className="flex items-center justify-between gap-2 border-t border-dashed border-[var(--line)] px-4 py-3"><span className="text-sm font-black">Usos: {item.value.uses}</span><span className="flex gap-2"><button onClick={(e) => { e.stopPropagation(); removeUse(item); }} disabled={busy || item.value.uses <= 0} aria-label="Disminuir uso" className="grid h-11 w-11 place-items-center rounded-full border-2 border-[var(--line)] text-xl font-black disabled:opacity-40">−</button><button onClick={(e) => { e.stopPropagation(); addUse(item); }} disabled={busy} aria-label="Sumar uso" className="grid h-11 w-11 place-items-center rounded-full bg-[var(--accent)] text-xl font-black text-[var(--on-accent)]">+</button></span></div></article>)}</section> : <section className="mt-6 overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow)]">{filtered.map(item => <button key={item.id} onClick={() => { setSelected(item); }} className="grid w-full grid-cols-[1fr_auto] items-center gap-3 border-b border-[var(--line)] p-4 text-left last:border-0 hover:bg-[var(--surface-2)] sm:grid-cols-[2fr_.7fr_.7fr_.8fr_auto]"><span className="min-w-0"><span className="block text-[11px] font-black uppercase tracking-widest text-[var(--accent)]">{item.value.brand}</span><span className="block font-display text-lg leading-tight [overflow-wrap:anywhere]">{item.value.name}</span><span className="text-xs text-[var(--muted)]">Talle {item.value.size} · {item.value.uses} usos</span></span><Badge tone={conditionTone(item.value.condition) as any}>{item.value.condition}</Badge><Badge tone={statusTone(item.value.status) as any}>{item.value.status}</Badge><span className="hidden text-right font-display text-lg sm:block">{money(item.value.marketPrice)}</span><span className="inline-flex items-center gap-1 text-xs font-bold"><MapPin size={14} /> {item.value.location}</span></button>)}</section>}
    </main>
    {formOpen && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]"><div className="mx-auto flex min-h-full max-w-3xl items-center justify-center"><form onSubmit={saveForm} className="w-full overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-hover)]"><div className="flex items-center justify-between border-b-2 border-[var(--accent)] bg-[var(--header-bg)] px-5 py-4 text-[var(--header-ink)]"><h2 className="font-display text-2xl">{editing ? 'Editar par' : 'Agregar par'}</h2><button type="button" onClick={() => setFormOpen(false)} aria-label="Cerrar formulario"><X /></button></div><div className="grid gap-4 p-5 sm:grid-cols-2">
      <label className="text-xs font-black uppercase sm:col-span-2">Nombre / modelo *<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ej: Air Jordan 1 Retro High OG" className={inputCls} /></label>
      <label className="text-xs font-black uppercase">Marca<select value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} className={inputCls}>{BRANDS.map(b => <option key={b}>{b}</option>)}</select></label>
      <label className="text-xs font-black uppercase">Colorway<input value={form.colorway} onChange={e => setForm({ ...form, colorway: e.target.value })} placeholder="Ej: Chicago / Blanco y rojo" className={inputCls} /></label>
      <div className="sm:col-span-2 rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface-2)] p-4">
        <p className="text-base font-black">📸 Foto del par - Arrastrá o subí</p>
        <div onDragOver={(e) => { e.preventDefault(); (e.currentTarget as HTMLDivElement).style.borderColor = 'var(--accent)'; }} onDragLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = ''; }} onDrop={(e) => { e.preventDefault(); (e.currentTarget as HTMLDivElement).style.borderColor = ''; const f = e.dataTransfer.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setForm({ ...form, photoData: String(r.result || '') }); r.readAsDataURL(f); }} className="mt-3 rounded-2xl border-2 border-dashed border-[var(--line)] bg-[var(--surface)] p-4 text-center">
          {form.photoData ? <img src={form.photoData} alt="Vista previa" className="mx-auto max-h-48 rounded-xl object-cover" /> : <p className="text-sm font-bold text-[var(--muted)]">Arrastrá la foto acá 👆<br />En celular tocá el botón de abajo 📱</p>}
          <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-black text-[var(--on-accent)]">📸 Elegir foto de tu PC<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setForm({ ...form, photoData: String(r.result || '') }); r.readAsDataURL(f); }} /></label>
          {form.photoData ? <button type="button" onClick={() => setForm({ ...form, photoData: '' })} className="ml-2 rounded-full border px-4 py-3 text-sm font-bold">Quitar foto</button> : null}
          <p className="mt-2 text-xs font-bold text-[var(--muted)]">Se guarda sola al apretar Guardar par. Sin Drive, sin Form.</p>
        </div>
        <label className="mt-3 block text-xs font-black uppercase">Nota para la foto <span className="font-medium normal-case text-[var(--muted)]">(opcional)</span><input value={form.photoNote} onChange={e => setForm({ ...form, photoNote: e.target.value })} placeholder="Ej: foto de frente" className={inputCls} /></label>
      </div>
      <label className="text-xs font-black uppercase">Talla (AR/US)<input type="text" inputMode="decimal" value={form.size} onFocus={selectAllText} onChange={e => setForm({ ...form, size: e.target.value })} placeholder="Ej: 10, 9.5 o 42.5" className={inputCls} /></label>
      <label className="text-xs font-black uppercase">Condición<select value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })} className={inputCls}>{CONDITIONS.map(b => <option key={b}>{b}</option>)}</select></label>
      <label className="text-xs font-black uppercase">Estado<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Status })} className={inputCls}>{STATUSES.map(b => <option key={b}>{b}</option>)}</select></label>
      <label className="text-xs font-black uppercase">Fecha de compra<input type="date" value={form.purchaseDate} onChange={e => setForm({ ...form, purchaseDate: e.target.value })} className={inputCls} /></label>
      <label className="text-xs font-black uppercase">Precio pagado (ARS)<input type="text" inputMode="decimal" placeholder="Ej: 150000" value={form.paidPrice} onFocus={selectAllText} onChange={e => setForm({ ...form, paidPrice: e.target.value })} className={inputCls} /></label>
      <label className="text-xs font-black uppercase">Precio actual de mercado (ARS)<input type="text" inputMode="decimal" placeholder="Ej: 150000" value={form.marketPrice} onFocus={selectAllText} onChange={e => setForm({ ...form, marketPrice: e.target.value })} className={inputCls} /></label>
      <label className="text-xs font-black uppercase">Tienda donde se compró<input value={form.store} onChange={e => setForm({ ...form, store: e.target.value })} placeholder="Ej: Outlet, reventa, tienda local" className={inputCls} /></label>
      <label className="text-xs font-black uppercase">Ubicación en casa<input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="Ej: Caja 1, Estante 2" className={inputCls} /></label>
      <label className="text-xs font-black uppercase">Veces usado<input type="text" inputMode="numeric" placeholder="Ej: 0" value={form.uses} onFocus={selectAllText} onChange={e => setForm({ ...form, uses: e.target.value })} className={inputCls} /></label>
      <label className="text-xs font-black uppercase sm:col-span-2">Notas<textarea rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Historia del par, detalles, limpieza…" className={inputCls} /></label>
      <label className="flex items-center gap-2 text-sm font-bold sm:col-span-2"><input type="checkbox" checked={form.favorite} onChange={e => setForm({ ...form, favorite: e.target.checked })} className="h-5 w-5 accent-[var(--accent)]" /> Marcar como favorito</label>
      {formError && <p className="font-bold text-[var(--danger)] sm:col-span-2">{formError}</p>}
      <div className="flex flex-wrap gap-2 sm:col-span-2"><button disabled={busy} className="flex-1 rounded-full bg-[var(--accent)] px-5 py-3 font-black text-[var(--on-accent)] transition hover:bg-[var(--accent-hover)] disabled:opacity-50">{busy ? 'Guardando…' : editing ? 'Guardar cambios' : 'Guardar par'}</button><button type="button" onClick={() => setFormOpen(false)} className="rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-5 py-3 font-black text-[var(--ink)]">Cancelar</button></div>
    </div></form></div></div>}
    {selected && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]"><div className="mx-auto flex min-h-full max-w-3xl items-center justify-center"><article className="w-full overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-hover)]"><div className="h-1.5 w-full" style={{ background: brandStyle(selected.value.brand, selected.value.colorway, selected.value.name).stripe }} aria-hidden="true" /><ShoeArt big brand={selected.value.brand} colorway={selected.value.colorway} name={selected.value.name} photoData={selected.value.photoData || ''} /><div className="p-5 sm:p-7"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-[.2em] text-[var(--accent)]">{selected.value.brand}</p><h2 className="font-display text-3xl leading-none [overflow-wrap:anywhere] sm:text-4xl">{selected.value.name}</h2><p className="mt-2 text-sm font-medium text-[var(--muted)] [overflow-wrap:anywhere]">{selected.value.colorway}</p></div><button onClick={() => setSelected(null)} aria-label="Cerrar detalle"><X /></button></div><div className="mt-4 flex flex-wrap gap-2"><Badge tone={conditionTone(selected.value.condition) as any}>{selected.value.condition}</Badge><Badge tone={statusTone(selected.value.status) as any}>{selected.value.status}</Badge><Badge>Talle {selected.value.size}</Badge>{selected.value.favorite && <Badge tone="fav"><Star size={13} fill="currentColor" /> Favorito</Badge>}{!SHOE_PHOTOS[selected.value.name] && <Badge tone="no-photo">Sin foto</Badge>}{selected.value.photoNote && <Badge>📸 {selected.value.photoNote}</Badge>}</div><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl bg-[var(--ink)] p-4 text-[var(--bg)]"><p className="text-[10px] uppercase tracking-widest opacity-70">Mercado</p><p className="font-display text-2xl">{money(selected.value.marketPrice)}</p><p className={`mt-1 flex items-center gap-1 text-xs font-bold ${profit(selected) >= 0 ? 'text-[var(--profit-pos-inv)]' : 'text-[var(--profit-neg-inv)]'}`}>{profit(selected) >= 0 ? <TrendingUp size={14} /> : <Minus size={14} />} {money(profit(selected))} vs. lo pagado</p></div><div className="rounded-2xl border border-[var(--line)] p-4"><p className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">Pagado</p><p className="font-display text-2xl">{money(selected.value.paidPrice)}</p><p className="mt-1 text-xs">Usado {selected.value.uses} {selected.value.uses === 1 ? 'vez' : 'veces'}</p></div><div className="rounded-2xl border border-[var(--line)] p-4"><p className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">Ubicación</p><p className="font-display text-xl [overflow-wrap:anywhere]">{selected.value.location || 'Sin ubicación'}</p><p className="mt-1 inline-flex items-center gap-1 text-xs"><Store size={13} /> <span className="[overflow-wrap:anywhere]">{selected.value.store || 'Sin tienda'}</span></p></div></div><dl className="mt-5 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2"><div><dt className="font-black uppercase text-[11px] text-[var(--muted)]">Fecha de compra</dt><dd className="mt-1 flex items-center gap-1 font-semibold"><Calendar size={14} /> {selected.value.purchaseDate || 'Sin fecha'}</dd></div><div><dt className="font-black uppercase text-[11px] text-[var(--muted)]">Estado y condición</dt><dd className="mt-1 font-semibold">{selected.value.status} · {selected.value.condition}</dd></div><div className="sm:col-span-2"><dt className="font-black uppercase text-[11px] text-[var(--muted)]">Notas</dt><dd className="mt-1 font-medium [overflow-wrap:anywhere]">{selected.value.notes || 'Sin notas.'}</dd></div></dl>
      {!SHOE_PHOTOS[selected.value.name] && <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-4 text-center"><p className="text-sm font-black">Sin foto - Arrastrá una foto en Editar</p></div>}
      {!confirmDelete ? <div className="mt-6 flex flex-wrap gap-2"><button onClick={() => openEdit(selected)} className="flex items-center gap-2 rounded-full bg-[var(--ink)] px-4 py-3 text-sm font-black text-[var(--bg)]"><Pencil size={16} /> Editar</button><button onClick={() => toggleFavorite(selected)} className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm font-black"><Heart size={16} fill={selected.value.favorite ? 'currentColor' : 'none'} /> {selected.value.favorite ? 'Quitar favorito' : 'Marcar favorito'}</button><button onClick={() => addUse(selected)} disabled={busy} className="rounded-full bg-[var(--accent-2)] px-4 py-3 text-sm font-black text-[var(--on-accent-2)] disabled:opacity-50">+ Sumar un uso</button><button onClick={() => duplicate(selected)} disabled={busy} className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm font-black"><Copy size={16} /> Duplicar</button><button onClick={() => setConfirmDelete(true)} className="ml-auto flex items-center gap-2 rounded-full border border-[var(--danger)] px-4 py-3 text-sm font-black text-[var(--danger)]"><Trash2 size={16} /> Eliminar</button></div> : <div className="danger-box mt-6 rounded-2xl p-4"><p className="font-black">¿Seguro que querés eliminar este par?</p><p className="mt-1 text-sm">Esta acción no se puede deshacer.</p><div className="mt-3 flex gap-2"><button onClick={() => remove(selected)} disabled={busy} className="rounded-full bg-[var(--danger)] px-4 py-2.5 text-sm font-black text-[var(--surface)] disabled:opacity-50">Sí, eliminar</button><button onClick={() => setConfirmDelete(false)} className="rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5 text-sm font-black">Cancelar</button></div></div>}
    </div></article></div></div>}
    {adminOpen && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]"><div className="mx-auto flex min-h-full max-w-4xl items-center justify-center"><section className="w-full overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-hover)]"><div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--accent)] bg-[var(--header-bg)] px-5 py-4 text-[var(--header-ink)]"><h2 className="font-display text-2xl">Panel Admin</h2><div className="flex flex-wrap gap-2"><button onClick={() => { setAdminOpen(false); setAdminTarget(null); setAdminAction(null); }} className="rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-black text-[var(--on-accent)]">Volver a mi colección</button><button onClick={() => { setAdminOpen(false); }} aria-label="Cerrar Panel Admin"><X /></button></div></div><div className="p-5 sm:p-6">
      {!isAdmin ? <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-2)] p-5"><p className="font-display text-2xl">No tenés permiso</p><p className="mt-2 text-sm text-[var(--muted)]">Este panel es solo para la cuenta admin.</p></div> : <>
      <p className="text-sm text-[var(--muted)]">Solo usuarios. No se muestran pares ni contraseñas.</p>
      {adminNotice && <p role="status" className="mt-3 rounded-xl border border-[var(--line)] bg-[var(--accent-2)] p-3 text-sm font-bold text-[var(--on-accent-2)]">{adminNotice}</p>}
      {adminError && <p role="alert" className="mt-3 rounded-xl bg-[#FEF2F2] p-3 text-sm font-bold text-[#7F1D1D]">{adminError}</p>}
      <form onSubmit={handleCreateUser} className="mt-4 rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface-2)] p-4">
        <h3 className="font-display text-xl">Crear nuevo usuario</h3>
        <p className="mt-1 text-sm text-[var(--muted)]">Solo el admin puede crear cuentas. La cuenta nueva empieza con 0 pares.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-black uppercase">Nombre<input value={newUserName} onChange={e => setNewUserName(e.target.value)} placeholder="Nombre del usuario" autoComplete="name" className={inputCls} /></label>
          <label className="text-xs font-black uppercase">Gmail<input type="email" value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} placeholder="nuevo@gmail.com" autoComplete="email" className={inputCls} /></label>
          <label className="text-xs font-black uppercase sm:col-span-2">Contraseña <span className="font-medium normal-case text-[var(--muted)]">(mínimo 6 caracteres)</span><div className="relative"><input type={showNewUserPassword ? 'text' : 'password'} autoComplete="new-password" value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} placeholder="Mínimo 6 caracteres" className={`${inputCls} pr-12`} /><button type="button" onClick={() => setShowNewUserPassword(!showNewUserPassword)} aria-label={showNewUserPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute bottom-2.5 right-3 text-[var(--muted)]">{showNewUserPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
        </div>
        <button disabled={createUserBusy} className="mt-3 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-black text-[var(--on-accent)] disabled:opacity-50">{createUserBusy ? 'Creando…' : 'Crear usuario'}</button>
      </form>
      {adminTarget && adminAction && adminAction !== 'delete' && <div className="mt-4 rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface-2)] p-4"><h3 className="font-display text-xl [overflow-wrap:anywhere]">{adminAction === 'name' ? 'Cambiar nombre' : adminAction === 'email' ? 'Cambiar Gmail' : 'Cambiar contraseña'} — {adminTarget.value.name}</h3>
        {adminAction === 'name' && <><label className="mt-3 block text-xs font-black uppercase">Nombre nuevo<input value={adminNameDraft} onChange={e => setAdminNameDraft(e.target.value)} placeholder="Nombre nuevo" className={inputCls} /></label><div className="mt-3 flex flex-wrap gap-2"><button disabled={adminBusy} onClick={saveAdminName} className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-black text-[var(--on-accent)] disabled:opacity-50">{adminBusy ? 'Guardando…' : 'Guardar nombre'}</button><button onClick={closeAdminAction} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-black">Cancelar</button></div></>}
        {adminAction === 'email' && <><label className="mt-3 block text-xs font-black uppercase">Gmail nuevo<input type="email" value={adminEmailDraft} onChange={e => setAdminEmailDraft(e.target.value)} placeholder="nuevo@gmail.com" className={inputCls} /></label><div className="mt-3 flex flex-wrap gap-2"><button disabled={adminBusy} onClick={saveAdminEmail} className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-black text-[var(--on-accent)] disabled:opacity-50">{adminBusy ? 'Guardando…' : 'Guardar Gmail'}</button><button onClick={closeAdminAction} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-black">Cancelar</button></div></>}
        {adminAction === 'password' && <><label className="mt-3 block text-xs font-black uppercase">Contraseña nueva <span className="font-medium normal-case text-[var(--muted)]">(mínimo 6 caracteres)</span><div className="relative"><input type={showAdminNewPassword ? 'text' : 'password'} autoComplete="new-password" value={adminNewPassword} onChange={e => setAdminNewPassword(e.target.value)} placeholder="Contraseña nueva" className={`${inputCls} pr-12`} /><button type="button" onClick={() => setShowAdminNewPassword(!showAdminNewPassword)} aria-label={showAdminNewPassword ? 'Ocultar contraseña nueva' : 'Mostrar contraseña nueva'} className="absolute bottom-2.5 right-3 text-[var(--muted)]">{showAdminNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label><label className="mt-3 block text-xs font-black uppercase">Confirmar contraseña nueva<div className="relative"><input type={showAdminConfirmPassword ? 'text' : 'password'} autoComplete="new-password" value={adminConfirmPassword} onChange={e => setAdminConfirmPassword(e.target.value)} placeholder="Confirmar contraseña nueva" className={`${inputCls} pr-12`} /><button type="button" onClick={() => setShowAdminConfirmPassword(!showAdminConfirmPassword)} aria-label={showAdminConfirmPassword ? 'Ocultar confirmación' : 'Mostrar confirmación'} className="absolute bottom-2.5 right-3 text-[var(--muted)]">{showAdminConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label><div className="mt-3 flex flex-wrap gap-2"><button disabled={adminBusy} onClick={saveAdminPassword} className="rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-black text-[var(--on-accent)] disabled:opacity-50">{adminBusy ? 'Guardando…' : 'Guardar contraseña'}</button><button onClick={closeAdminAction} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-black">Cancelar</button></div></>}
      </div>}
      {adminTarget && adminAction === 'delete' && <div className="danger-box mt-4 rounded-2xl p-4"><p className="font-black">¿Seguro que querés eliminar esta cuenta?</p><p className="mt-1 text-sm [overflow-wrap:anywhere]">Se eliminará {adminTarget.value.name} ({adminTarget.value.email}) y su colección. Esta acción no se puede deshacer.</p>{normalizeEmail(adminTarget.value.email) === ADMIN_EMAIL && <p className="mt-2 font-bold">No se puede eliminar la cuenta admin.</p>}<div className="mt-3 flex flex-wrap gap-2"><button disabled={adminBusy || normalizeEmail(adminTarget.value.email) === ADMIN_EMAIL} onClick={deleteAdminUser} className="rounded-full bg-[var(--danger)] px-4 py-2.5 text-sm font-black text-[var(--surface)] disabled:opacity-50">{adminBusy ? 'Eliminando…' : 'Sí, eliminar cuenta'}</button><button onClick={closeAdminAction} className="rounded-full border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5 text-sm font-black">Cancelar</button></div></div>}
      <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--line)]"><table className="w-full min-w-[640px] border-collapse text-left text-sm"><thead><tr className="bg-[var(--surface-2)]"><th className="px-4 py-3 font-black uppercase text-xs">Nombre</th><th className="px-4 py-3 font-black uppercase text-xs">Gmail</th><th className="px-4 py-3 font-black uppercase text-xs">Acciones</th></tr></thead><tbody>{users.length === 0 ? <tr><td colSpan={3} className="px-4 py-4 text-center text-[var(--muted)]">No hay cuentas registradas.</td></tr> : users.map(u => <tr key={u.id} className="border-t border-[var(--line)]"><td className="px-4 py-3 font-bold [overflow-wrap:anywhere]">{u.value.name}{normalizeEmail(u.value.email) === ADMIN_EMAIL && <span className="ml-2 rounded-full bg-[var(--accent-2)] px-2 py-0.5 text-[10px] font-black text-[var(--on-accent-2)]">ADMIN</span>}</td><td className="px-4 py-3 [overflow-wrap:anywhere]">{u.value.email}</td><td className="px-4 py-3"><span className="flex flex-wrap gap-1.5"><button onClick={() => openAdminAction(u, 'name')} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-black">Cambiar nombre</button><button onClick={() => openAdminAction(u, 'email')} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-black">Cambiar Gmail</button><button onClick={() => openAdminAction(u, 'password')} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-xs font-black">Cambiar contraseña</button><button onClick={() => openAdminAction(u, 'delete')} disabled={normalizeEmail(u.value.email) === ADMIN_EMAIL} className="rounded-full border border-[var(--danger)] px-3 py-2 text-xs font-black text-[var(--danger)] disabled:opacity-50">Eliminar cuenta</button></span></td></tr>)}</tbody></table></div>
      <p className="mt-3 text-xs text-[var(--muted)]">Total: {users.length} {users.length === 1 ? 'cuenta' : 'cuentas'}. Las contraseñas nunca se muestran.</p>
      </>}
    </div></section></div></div>}
    {showLogoutConfirm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]" onClick={() => setShowLogoutConfirm(false)}><div className="w-full max-w-sm rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-5 text-center shadow-[var(--shadow)]" onClick={(e) => e.stopPropagation()}><p className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--accent-2)] text-[var(--on-accent-2)]"><LogOut size={26} /></p><h2 className="mt-3 font-display text-2xl">¿Desea cerrar sesión?</h2><p className="mt-2 text-sm font-medium text-[var(--muted)]">{currentUser ? `${currentUser.name}, ¿desea cerrar sesión?` : '¿Desea cerrar sesión?'}<br />Tus pares quedan guardados, no se borra nada.</p><div className="mt-5 grid gap-2"><button onClick={confirmLogout} className="w-full rounded-full bg-[var(--danger)] px-5 py-3.5 text-base font-black text-white">Sí, cerrar sesión</button><button onClick={() => setShowLogoutConfirm(false)} className="w-full rounded-full border-2 border-[var(--line)] bg-[var(--surface-2)] px-5 py-3.5 text-base font-black">No, quedarme</button></div></div></div>}
    {securityOpen && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]"><div className="mx-auto flex min-h-full max-w-2xl items-center justify-center"><div className="relative w-full"><button onClick={() => setSecurityOpen(false)} aria-label="Cerrar Seguridad y privacidad" className="absolute -top-2 right-2 z-10 grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow)]"><X size={18} /></button><SecurityNotice /><button onClick={() => setSecurityOpen(false)} className="mt-3 w-full rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-black text-[var(--on-accent)]">Entendido, cerrar</button></div></div></div>}
    </>}
  </div>;
}
