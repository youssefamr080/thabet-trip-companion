import { describe, it, expect } from 'vitest';
import { bookingTotal, seatPrices, isFinished, manifestTotals, takenSeats, ticketPayload } from './trips-model';
describe('trips', () => {
  it('a trip whose date has passed is finished', () => { expect(isFinished('2026-12-01', '2026-12-06')).toBe(true); expect(isFinished('2026-12-06', '2026-12-06')).toBe(false); });
  it('manifest separates who paid from who owes, ignoring unconfirmed bookings', () => {
    const m = manifestTotals([{ status: 'confirmed', total: 1000, paid: 1000 }, { status: 'confirmed', total: 800, paid: 300 }, { status: 'pending', total: 500, paid: 0 }]);
    expect(m).toEqual({ total: 1800, paid: 1300, owed: 500, paidCount: 1, owingCount: 1 });
  });
  it('pending and confirmed bookings hold their seats, rejected do not', () => { expect(takenSeats([{ status: 'pending', seats: [1] }, { status: 'confirmed', seats: [2, 3] }, { status: 'rejected', seats: [4] }])).toEqual([1, 2, 3]); });
  it('ticket QR carries the booked seat numbers', () => { expect(ticketPayload({ ticketCode: 'ABC', code: 'BK-1', seats: [5, 6], trip: 'x', date: '2026-12-10' })).toContain('SEATS:5,6'); });
  it('discount comes off the seat price and the extra fee is added', () => { expect(seatPrices({ price: 500, childPrice: 0, discountPercent: 10, extraFee: 20 })).toEqual({ adult: 470, child: 470 }); });
  it('children pay the child price plus the extra fee', () => { expect(bookingTotal({ price: 500, childPrice: 250, discountPercent: 0, extraFee: 20 }, 3, 1)).toBe(520 * 2 + 270); });
});
