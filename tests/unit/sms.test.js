// Real-shaped Egyptian bank / wallet SMS bodies. No account numbers, no phone
// numbers: only the wording the parser has to survive.
import { describe, it, expect } from 'vitest';
import { parseBankSms, smsNum } from '../../src/lib/sms.js';

const OUT = (amount, extra = {}) => ({ ok: true, kind: 'o', amt: amount, ...extra });
const IN = (amount, extra = {}) => ({ ok: true, kind: 'i', amt: amount, ...extra });

describe('parseBankSms: outgoing', () => {
  it('CIB card purchase with a date, balance and merchant', () => {
    const r = parseBankSms('CIB: Purchase of EGP 250.00 on card ending 1234 at CARREFOUR on 05/12/2026 14:22. Available balance EGP 5,000.00');
    expect(r).toMatchObject(OUT(250));
    expect(r.merchant).toBe('CARREFOUR');
    expect(r.date).toBe('2026-12-05');
    expect(r.bank).toBe('cib');
  });

  it('InstaPay debit in Arabic with the balance at the end', () => {
    const r = parseBankSms('تم خصم 150.00 ج.م من حسابك عبر انستاباي لصالح شركة اورنج. رصيدك 2000 ج.م');
    expect(r).toMatchObject(OUT(150));
    expect(r.merchant).toBe('شركة اورنج');
  });

  it('card debit at a merchant with a dash date', () => {
    expect(parseBankSms('Your card was debited EGP 89.50 at UBER on 03-12-2026')).toMatchObject(OUT(89.5, { merchant: 'UBER', date: '2026-12-03' }));
  });

  it('Arabic purchase line', () => {
    expect(parseBankSms('قيمة عملية شراء 340.00 جنيه لدى سوبر ماركت مترو')).toMatchObject(OUT(340, { merchant: 'سوبر ماركت مترو' }));
  });

  it('bill payment', () => {
    expect(parseBankSms('تم سداد فاتورة الكهرباء بمبلغ 275.50 جنيه من حسابك')).toMatchObject(OUT(275.5));
  });

  it('ATM withdrawal with thousands separator', () => {
    expect(parseBankSms('ATM withdrawal EGP 1,000.00 on 02/12/2026')).toMatchObject(OUT(1000, { date: '2026-12-02' }));
  });

  it('Arabic-Indic digits', () => {
    expect(parseBankSms('تم خصم ٥٠٠ جنيه من حسابك')).toMatchObject(OUT(500));
  });

  it('instapay transfer is flagged as a transfer', () => {
    const r = parseBankSms('InstaPay transfer to MOHAMED: EGP 300.00 debited');
    expect(r).toMatchObject(OUT(300, { transfer: true }));
    expect(r.merchant.startsWith('MOHAMED')).toBe(true);
  });
});

describe('parseBankSms: incoming', () => {
  it('received transfer via InstaPay', () => {
    const r = parseBankSms('Banque Misr: You have received EGP 1,200.00 from AHMED via InstaPay on 04/12/2026');
    expect(r).toMatchObject(IN(1200, { merchant: 'AHMED', date: '2026-12-04' }));
  });

  it('salary deposit in Arabic', () => {
    expect(parseBankSms('تم إيداع مرتب شهر نوفمبر بمبلغ 8,500.00 جنيه في حسابك')).toMatchObject(IN(8500));
  });

  it('refund credited back to the card', () => {
    expect(parseBankSms('Refund of EGP 45.00 credited to your card ending 9876')).toMatchObject(IN(45));
  });

  it('transfer received from a company', () => {
    expect(parseBankSms('تم استلام تحويل من شركة نون بمبلغ 600 جنيه')).toMatchObject(IN(600, { merchant: 'شركة نون' }));
  });
});

describe('parseBankSms: messages that must not become an expense', () => {
  it('OTP message', () => {
    expect(parseBankSms('Your OTP is 123456. Do not share it.').ok).toBe(false);
  });

  it('balance-only message', () => {
    expect(parseBankSms('CIB: Your available balance is EGP 12,345.67').ok).toBe(false);
  });

  it('fees are not counted as spending', () => {
    expect(parseBankSms('خصم رسوم 25 جنيه من حسابك').ok).toBe(false);
  });

  it('transfer between your own wallets is skipped', () => {
    expect(parseBankSms('Vodafone Cash: تم تحويل 200 جنيه لرقم 01000000000 من محفظتك')).toEqual({ ok: false, why: 'own' });
  });

  it('foreign currency is skipped', () => {
    expect(parseBankSms('USD 20.00 purchase at AMAZON')).toEqual({ ok: false, why: 'cur' });
  });

  it('empty and junk input', () => {
    expect(parseBankSms('').ok).toBe(false);
    expect(parseBankSms('hello').ok).toBe(false);
  });
});

describe('smsNum', () => {
  it('reads thousands separators and comma decimals', () => {
    expect(smsNum('1,234.50')).toBe(1234.5);
    expect(smsNum('12,50')).toBe(12.5);
    expect(smsNum('0')).toBe(0);
    expect(smsNum('abc')).toBe(0);
  });
});
