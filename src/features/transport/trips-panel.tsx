import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import QRCode from 'qrcode';
import { Armchair, CalendarDays, Printer, Save, Ticket, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useWorkspace, type LiveBooking } from './workspace';
import { SeatMap } from './seat-map';
import { tripSchema, tripStatusLabel, tripTypeLabel, seatPrices, bookingTotal, isFinished, manifestTotals, takenSeats, ticketPayload, type Trip, type TripInput } from './trips-model';
import { saveTrip, bookSeats, recordPayment } from './trips.functions';

const money = (n: number) => n.toLocaleString('ar-EG');
const today = () => new Date().toISOString().slice(0, 10);
const statusLabel: Record<string, string> = { pending: 'بانتظار الموافقة', confirmed: 'مؤكد', rejected: 'مرفوض', cancelled: 'ملغي' };

export function TripsPanel({ adding, onClose }: { adding: boolean; onClose: () => void }) {
  const ws = useWorkspace();
  const [open, setOpen] = useState<Trip | null>(null);
  const [editing, setEditing] = useState<Trip | null>(null);
  const trips = ws.trips ?? [];
  return <>
    {trips.length ? <div className="fleet-grid">{trips.map(t => {
      const v = ws.vehicles.find(x => x.id === t.vehicleId);
      const bs = ws.bookings.filter(b => b.tripId === t.id);
      const done = isFinished(t.travelDate, today());
      const free = v ? v.capacity - v.disabledSeats.length - takenSeats(bs).length : 0;
      return <article className="fleet-item" key={t.id}><div className="fleet-item-body">
        <div className="flex justify-between mb-3"><span className={`status-pill ${done || t.status !== 'open' ? 'warning' : ''}`}>{done && t.status === 'open' ? 'رحلة منتهية' : tripStatusLabel[t.status]}</span><span className="text-[10px] text-muted-foreground">{v?.plate}</span></div>
        <h3>{t.title || t.route}</h3>{t.title && <p className="text-xs">{t.route}</p>}
        <p className="text-xs text-muted-foreground"><CalendarDays className="inline ml-1" size={11}/>{t.travelDate} • {t.departTime}</p>
        <div className="fleet-specs"><span>{v?.name ?? '—'}</span><span><Armchair size={12} className="inline ml-1"/>{free} مقعد متاح</span><span>{bs.length} حجز</span><span>{tripTypeLabel[t.tripType]}</span>{t.companyId && <span>{ws.companies.find(c => c.id === t.companyId)?.name}</span>}</div>
        <div className="flex justify-between items-center"><p className="text-primary font-semibold">{money(seatPrices(t).adult)} <small className="font-normal text-[10px] text-muted-foreground">ج.م / مقعد</small></p><div className="flex gap-1">{ws.admin && <Button variant="ghost" size="sm" onClick={() => setEditing(t)}>تعديل</Button>}<Button variant="outline" size="sm" onClick={() => setOpen(t)}>{done ? 'كشف الحساب' : 'فتح الرحلة'}</Button></div></div>
      </div></article>;
    })}</div> : <section className="panel"><div className="empty-state">{ws.vehicles.length ? 'لا توجد رحلات بعد — أضف أول رحلة' : 'أضف مركبة من صفحة الأسطول أولاً، ثم أنشئ الرحلات'}</div></section>}
    {(adding || editing) && <TripForm trip={editing} onClose={() => { setEditing(null); onClose(); }}/>}
    {open && <TripDetail trip={trips.find(t => t.id === open.id) ?? open} onClose={() => setOpen(null)}/>}
  </>;
}

function useRefresh() {
  const qc = useQueryClient(); const router = useRouter();
  return async () => { await qc.invalidateQueries({ queryKey: ['transport-workspace'] }); await router.invalidate(); };
}

function TripForm({ trip, onClose }: { trip: Trip | null; onClose: () => void }) {
  const ws = useWorkspace(); const save = useServerFn(saveTrip); const refresh = useRefresh();
  const [f, setF] = useState<TripInput>(trip ?? { route: '', travelDate: today(), departTime: '07:00', vehicleId: ws.vehicles.find(v => v.active)?.id ?? '', price: 0, active: true, title: '', origin: '', destination: '', stops: [], arriveTime: '', description: '', tripType: 'tourism', status: 'open', companyId: '', childPrice: 0, discountPercent: 0, extraFee: 0 });
  const [stops, setStops] = useState((trip?.stops ?? []).join('، '));
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof TripInput>(k: K, v: TripInput[K]) => setF(x => ({ ...x, [k]: v }));
  const vehicles = ws.vehicles.filter(v => v.active || v.id === f.vehicleId);
  const prices = seatPrices(f);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const route = f.origin && f.destination ? `${f.origin} ← ${f.destination}` : f.route;
    const p = tripSchema.safeParse({ ...f, route, stops: stops.split(/[،,]/).map(x => x.trim()).filter(Boolean) });
    if (!p.success) { toast.error(p.error.issues[0]?.message ?? 'بيانات غير صالحة'); return; }
    setBusy(true);
    try { await save({ data: p.data }); await refresh(); toast.success('تم حفظ الرحلة'); onClose(); } catch (err) { toast.error(err instanceof Error ? err.message : 'تعذر الحفظ'); } finally { setBusy(false); }
  }
  const num = (k: 'price' | 'childPrice' | 'discountPercent' | 'extraFee', label: string) => <label className="form-field">{label}<input type="number" min={0} className="filter-input" value={f[k]} onChange={e => set(k, Number(e.target.value))}/></label>;
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent dir="rtl" className="max-w-2xl max-h-[92dvh] overflow-y-auto">
    <DialogTitle className="text-right">{trip ? 'تعديل الرحلة' : 'إضافة رحلة جديدة'}</DialogTitle><DialogDescription className="text-right">لكل رحلة تاريخها ومركبتها وأسعارها الخاصة.</DialogDescription>
    <form className="space-y-4" onSubmit={submit}>
      <h4 className="font-semibold text-sm">بيانات الرحلة</h4>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="form-field">اسم الرحلة<input className="filter-input" value={f.title} placeholder="رحلة شرم الشيخ الصيفية" onChange={e => set('title', e.target.value)}/></label>
        <label className="form-field">شركة السياحة<select className="filter-input" value={f.companyId} onChange={e => set('companyId', e.target.value)}><option value="">كل الشركات</option>{ws.companies.filter(c => c.active || c.id === f.companyId).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="form-field">نقطة الانطلاق<input className="filter-input" value={f.origin} placeholder="القاهرة" onChange={e => set('origin', e.target.value)}/></label>
        <label className="form-field">وجهة الوصول<input className="filter-input" value={f.destination} placeholder="الغردقة" onChange={e => set('destination', e.target.value)}/></label>
        {!(f.origin && f.destination) && <label className="form-field sm:col-span-2">عنوان / خط السير<input className="filter-input" value={f.route} placeholder="القاهرة ← الغردقة" onChange={e => set('route', e.target.value)}/></label>}
        <label className="form-field sm:col-span-2">أماكن التوقف (افصل بينها بفاصلة)<input className="filter-input" value={stops} placeholder="السويس، رأس غارب" onChange={e => setStops(e.target.value)}/></label>
        <label className="form-field">تاريخ الرحلة<input type="date" className="filter-input" value={f.travelDate} onChange={e => set('travelDate', e.target.value)}/></label>
        <label className="form-field">نوع الرحلة<select className="filter-input" value={f.tripType} onChange={e => set('tripType', e.target.value as TripInput['tripType'])}>{Object.entries(tripTypeLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="form-field">موعد التحرك<input type="time" className="filter-input" value={f.departTime} onChange={e => set('departTime', e.target.value)}/></label>
        <label className="form-field">موعد الوصول المتوقع<input type="time" className="filter-input" value={f.arriveTime} onChange={e => set('arriveTime', e.target.value)}/></label>
        <label className="form-field">حالة الرحلة<select className="filter-input" value={f.status} onChange={e => set('status', e.target.value as TripInput['status'])}>{Object.entries(tripStatusLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="form-field">المركبة<select className="filter-input" value={f.vehicleId} onChange={e => set('vehicleId', e.target.value)}>{vehicles.map(v => <option key={v.id} value={v.id}>{v.name} • {v.type} • {v.capacity - v.disabledSeats.length} مقعد</option>)}</select></label>
        <label className="form-field sm:col-span-2">وصف الرحلة<textarea className="filter-input min-h-20" value={f.description} onChange={e => set('description', e.target.value)}/></label>
      </div>
      <h4 className="font-semibold text-sm">الأسعار (ج.م)</h4>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{num('price', 'سعر الكرسي')}{num('childPrice', 'سعر الطفل (0 = نفس السعر)')}{num('discountPercent', 'خصم %')}{num('extraFee', 'رسوم إضافية / مقعد')}</div>
      <p className="text-xs text-muted-foreground">السعر النهائي: الكبير {money(prices.adult)} ج.م • الطفل {money(prices.child)} ج.م</p>
      <Button className="w-full" disabled={busy}><Save/>حفظ الرحلة</Button>
    </form>
  </DialogContent></Dialog>;
}

function TripDetail({ trip, onClose }: { trip: Trip; onClose: () => void }) {
  const ws = useWorkspace(); const refresh = useRefresh();
  const book = useServerFn(bookSeats); const pay = useServerFn(recordPayment);
  const v = ws.vehicles.find(x => x.id === trip.vehicleId);
  const bs = ws.bookings.filter(b => b.tripId === trip.id);
  const done = isFinished(trip.travelDate, today());
  const m = manifestTotals(bs);
  const [seats, setSeats] = useState<number[]>([]);
  const [companyId, setCompanyId] = useState(ws.companies.find(c => c.active)?.id ?? '');
  const [passenger, setPassenger] = useState('');
  const [children, setChildren] = useState(0);
  const [method, setMethod] = useState<'instant' | 'deferred'>('deferred');
  const [ticket, setTicket] = useState<LiveBooking | null>(null);
  const [busy, setBusy] = useState(false);
  const company = (id: string) => ws.companies.find(c => c.id === id)?.name ?? '—';
  async function submit() {
    setBusy(true);
    try { await book({ data: { tripId: trip.id, companyId, seats, passenger, method, children: Math.min(children, seats.length) } }); await refresh(); setSeats([]); setPassenger(''); toast.success(ws.admin ? 'تم الحجز وإصدار التذكرة' : 'تم إرسال طلب الحجز للموافقة'); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'تعذر الحجز'); } finally { setBusy(false); }
  }
  async function addPayment(b: LiveBooking) {
    const left = b.total - b.paid; const raw = window.prompt(`المبلغ المدفوع (المتبقي ${money(left)} ج.م)`, String(left));
    const amount = Number(raw); if (!raw || !(amount > 0) || !b.dbId) return;
    try { await pay({ data: { id: b.dbId, amount } }); await refresh(); toast.success('تم تسجيل الدفعة'); } catch (e) { toast.error(e instanceof Error ? e.message : 'تعذر التسجيل'); }
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent dir="rtl" className="max-w-4xl max-h-[92dvh] overflow-y-auto">
    <DialogTitle className="text-right">{trip.route}</DialogTitle>
    <DialogDescription className="text-right">{trip.travelDate} • {trip.departTime}{trip.arriveTime ? ` ← ${trip.arriveTime}` : ''} • {v?.name} {v?.plate}{done ? ' • رحلة منتهية' : ''}</DialogDescription>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
      <div className="panel p-2">الإجمالي<br/><strong>{money(m.total)} ج.م</strong></div>
      <div className="panel p-2">المدفوع<br/><strong className="text-primary">{money(m.paid)} ج.م</strong></div>
      <div className="panel p-2">المتبقي على الشركات<br/><strong className="text-destructive">{money(m.owed)} ج.م</strong></div>
      <div className="panel p-2">دفعوا / عليهم<br/><strong>{m.paidCount} / {m.owingCount}</strong></div>
    </div>
    {trip.description && <p className="text-sm">{trip.description}</p>}{trip.stops.length > 0 && <p className="text-xs text-muted-foreground">التوقف: {trip.stops.join(' ← ')}</p>}
    {!done && trip.status === 'open' && v && <div className="booking-form-layout">
      <div className="space-y-3">
        <label className="form-field">شركة السياحة<select className="filter-input" value={companyId} onChange={e => setCompanyId(e.target.value)}>{ws.companies.filter(c => c.active).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="form-field">اسم المسافر / المجموعة<input className="filter-input" value={passenger} onChange={e => setPassenger(e.target.value)}/></label>
        <div className="form-field">نوع الدفع<div className="flex gap-2"><Button type="button" className="flex-1" variant={method === 'deferred' ? 'default' : 'outline'} onClick={() => setMethod('deferred')}>آجل</Button><Button type="button" className="flex-1" variant={method === 'instant' ? 'default' : 'outline'} onClick={() => setMethod('instant')}>نقدي</Button></div></div>
        <label className="form-field">عدد الأطفال من المقاعد المختارة<input type="number" min={0} max={seats.length} className="filter-input" value={children} onChange={e => setChildren(Number(e.target.value))}/></label>
        <div className="booking-summary"><p>المقاعد: {seats.length ? seats.join('، ') : '—'}</p><div className="flex justify-between"><span>الإجمالي</span><strong className="text-primary">{money(bookingTotal(trip, seats.length, children))} ج.م</strong></div></div>
        <Button className="w-full" disabled={!seats.length || !companyId || busy} onClick={submit}><Ticket/>حجز {seats.length || ''} مقعد</Button>
      </div>
      <SeatMap capacity={v.capacity} layout={v.layout} disabledSeats={v.disabledSeats} booked={takenSeats(bs)} selected={seats} onSeat={n => setSeats(s => s.includes(n) ? s.filter(x => x !== n) : [...s, n])}/>
    </div>}
    <h3 className="font-semibold mt-2">{done ? 'كشف الرحلة: من دفع ومن عليه فلوس' : 'حجوزات الرحلة'}</h3>
    {bs.length ? <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr className="text-muted-foreground"><th className="text-right p-2">الحجز</th><th className="text-right">الشركة / المسافر</th><th className="text-right">المقاعد</th><th className="text-right">الحالة</th><th className="text-right">الإجمالي</th><th className="text-right">المدفوع</th><th className="text-right">المتبقي</th><th/></tr></thead>
      <tbody>{bs.map(b => { const owes = b.total - b.paid; return <tr key={b.id} className="border-t">
        <td className="p-2">{b.id}</td><td>{company(b.companyId)}{b.passenger ? ` — ${b.passenger}` : ''}</td><td>{b.seats.join('، ')}</td>
        <td>{statusLabel[b.status] ?? b.status}</td><td>{money(b.total)}</td><td>{money(b.paid)}</td>
        <td className={b.status === 'confirmed' && owes > 0 ? 'text-destructive font-semibold' : 'text-primary'}>{b.status !== 'confirmed' ? '—' : owes > 0 ? `${money(owes)} عليه` : 'دفع بالكامل'}</td>
        <td className="flex gap-1 p-1">{b.status === 'confirmed' && <Button size="sm" variant="outline" onClick={() => setTicket(b)}><Ticket/>التذكرة</Button>}{ws.admin && b.status === 'confirmed' && owes > 0 && <Button size="sm" variant="outline" onClick={() => addPayment(b)}><Wallet/>دفعة</Button>}</td>
      </tr>; })}</tbody></table></div> : <div className="empty-state">لا توجد حجوزات على هذه الرحلة</div>}
    {ticket && <TicketDialog b={ticket} trip={trip} companyName={company(ticket.companyId)} vehicle={v ? `${v.name} • ${v.plate}` : ''} onClose={() => setTicket(null)}/>}
  </DialogContent></Dialog>;
}

function TicketDialog({ b, trip, companyName, vehicle, onClose }: { b: LiveBooking; trip: Trip; companyName: string; vehicle: string; onClose: () => void }) {
  const [qr, setQr] = useState('');
  useEffect(() => { void QRCode.toDataURL(ticketPayload({ ticketCode: b.ticketCode ?? b.id, code: b.id, seats: b.seats, trip: trip.route, date: trip.travelDate }), { width: 220, margin: 1 }).then(setQr); }, [b, trip]);
  function print() {
    const w = window.open('', '_blank', 'width=420,height=640'); if (!w) return;
    w.document.write(`<html dir="rtl"><head><title>${b.id}</title><style>body{font-family:sans-serif;text-align:center;padding:16px}h2{margin:4px}p{margin:4px}.seats{font-size:22px;font-weight:bold}</style></head><body><h2>Thabet Comfort Trip</h2><p>${trip.route}</p><p>${trip.travelDate} • ${trip.departTime}</p><p>${vehicle}</p><img src="${qr}" width="200"/><p class="seats">عدد المقاعد: ${b.seats.length} — أرقام: ${b.seats.join('، ')}</p><p>${companyName}${b.passenger ? ' — ' + b.passenger : ''}</p><p>رقم الحجز ${b.id} • ${b.ticketCode ?? ''}</p><script>onload=()=>print()</script></body></html>`);
    w.document.close();
  }
  return <Dialog open onOpenChange={o => { if (!o) onClose(); }}><DialogContent dir="rtl" className="max-w-sm text-center">
    <DialogTitle className="text-center">تذكرة {b.id}</DialogTitle><DialogDescription className="text-center">{trip.route} • {trip.travelDate} • {trip.departTime}</DialogDescription>
    {qr && <img src={qr} alt={`رمز QR للحجز ${b.id}`} className="mx-auto" width={200} height={200}/>}
    <p className="text-lg font-bold">عدد المقاعد: {b.seats.length} — أرقام: {b.seats.join('، ')}</p>
    <p className="text-xs text-muted-foreground">{companyName}{b.passenger ? ` — ${b.passenger}` : ''} • {vehicle}</p>
    <Button onClick={print}><Printer/>طباعة التذكرة</Button>
  </DialogContent></Dialog>;
}
