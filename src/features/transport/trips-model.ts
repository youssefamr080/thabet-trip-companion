import { z } from 'zod';
export const tripSchema = z.object({
  id: z.string().uuid().optional(),
  route: z.string().trim().min(3, 'خط السير مطلوب').max(120),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'تاريخ الرحلة مطلوب'),
  departTime: z.string().regex(/^\d{2}:\d{2}$/),
  vehicleId: z.string().uuid('اختر المركبة'),
  price: z.number().min(0).max(1000000),
  active: z.boolean(),
  title: z.string().trim().max(120),
  origin: z.string().trim().max(80),
  destination: z.string().trim().max(80),
  stops: z.array(z.string().trim().min(1).max(80)).max(20),
  arriveTime: z.string().regex(/^(\d{2}:\d{2})?$/),
  description: z.string().trim().max(1000),
  tripType: z.enum(['tourism', 'religious', 'school', 'business', 'transfer', 'other']),
  status: z.enum(['draft', 'open', 'completed', 'cancelled']),
  companyId: z.string().uuid().or(z.literal('')),
  childPrice: z.number().min(0).max(1000000),
  discountPercent: z.number().min(0, 'الخصم من 0 إلى 100%').max(100, 'الخصم من 0 إلى 100%'),
  extraFee: z.number().min(0).max(1000000),
});
export type TripInput = z.infer<typeof tripSchema>;
export type Trip = Omit<TripInput, 'id'> & { id: string };
export const bookSchema = z.object({ tripId: z.string().uuid(), companyId: z.string().uuid(), seats: z.array(z.number().int().min(1).max(80)).min(1).max(80), passenger: z.string().trim().max(100), method: z.enum(['instant', 'deferred']), children: z.number().int().min(0).max(80) });
export type ManifestBooking = { status: string; total: number; paid: number };
/** A trip is finished once its travel date is before today (dates as YYYY-MM-DD). */
export function isFinished(travelDate: string, today: string) { return travelDate < today; }
/** Money manifest: only confirmed bookings count; paid and owed are kept separate from booking status. */
export function manifestTotals(bookings: ManifestBooking[]) {
  const live = bookings.filter(b => b.status === 'confirmed');
  const total = live.reduce((s, b) => s + b.total, 0), paid = live.reduce((s, b) => s + b.paid, 0);
  return { total, paid, owed: total - paid, paidCount: live.filter(b => b.paid >= b.total).length, owingCount: live.filter(b => b.paid < b.total).length };
}
export function takenSeats(bookings: { status: string; seats: number[] }[]) {
  return bookings.filter(b => b.status === 'pending' || b.status === 'confirmed').flatMap(b => b.seats);
}
export function ticketPayload(t: { ticketCode: string; code: string; seats: number[]; trip: string; date: string }) {
  return `TCT|${t.ticketCode}|${t.code}|${t.date}|${t.trip}|SEATS:${t.seats.join(',')}`;
}
export const tripStatusLabel = { draft: 'مسودة', open: 'متاحة للحجز', completed: 'مكتملة', cancelled: 'ملغاة' } as const;
export const tripTypeLabel = { tourism: 'سياحية', religious: 'دينية', school: 'مدرسية', business: 'عمل', transfer: 'نقل / توصيل', other: 'أخرى' } as const;
export type TripPricing = { price: number; childPrice: number; discountPercent: number; extraFee: number };
/** Seat prices: adult = price minus discount % plus extra fee; child = child price plus extra fee, or the adult price when no child price is set. Mirrors book_trip_seats. */
export function seatPrices(p: TripPricing) {
  const adult = Math.round(p.price * (100 - p.discountPercent)) / 100 + p.extraFee;
  return { adult, child: p.childPrice > 0 ? p.childPrice + p.extraFee : adult };
}
export function bookingTotal(p: TripPricing, seats: number, children: number) {
  const { adult, child } = seatPrices(p); const kids = Math.min(Math.max(children, 0), seats);
  return adult * (seats - kids) + child * kids;
}
