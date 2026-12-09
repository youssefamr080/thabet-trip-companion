import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { tripSchema, bookSchema } from './trips-model';

export const saveTrip = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(tripSchema).handler(async ({ data, context }) => {
  const { data: admin } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (!admin) throw new Error('إدارة الرحلات متاحة للمدير فقط');
  const row = { route: data.route, travel_date: data.travelDate, depart_time: data.departTime, vehicle_id: data.vehicleId, price: data.price, active: data.status === 'open', title: data.title, origin: data.origin, destination: data.destination, stops: data.stops, arrive_time: data.arriveTime, description: data.description, trip_type: data.tripType, status: data.status, company_id: data.companyId || null, child_price: data.childPrice, discount_percent: data.discountPercent, extra_fee: data.extraFee };
  const r = data.id ? await context.supabase.from('transport_trips').update(row).eq('id', data.id) : await context.supabase.from('transport_trips').insert(row);
  if (r.error) throw new Error('تعذر حفظ الرحلة');
});
export const bookSeats = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(bookSchema).handler(async ({ data, context }) => {
  const { data: id, error } = await context.supabase.rpc('book_trip_seats', { _trip_id: data.tripId, _company_id: data.companyId, _seats: data.seats, _passenger: data.passenger, _method: data.method, _children: data.children });
  if (error) throw new Error(error.message.includes('Seat') ? 'أحد المقاعد محجوز بالفعل أو خارج الخدمة' : error.message.includes('Trip') ? 'الرحلة غير متاحة للحجز' : 'تعذر إتمام الحجز');
  return { id: id as string };
});
export const recordPayment = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), amount: z.number().positive().max(10000000) })).handler(async ({ data, context }) => {
  const { error } = await context.supabase.rpc('record_booking_payment', { _id: data.id, _amount: data.amount });
  if (error) throw new Error('تعذر تسجيل الدفعة؛ تأكد أن المبلغ لا يتجاوز المتبقي');
});
