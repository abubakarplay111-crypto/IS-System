import { NextResponse } from 'next/server';
import { sendWhatsAppTemplate } from '@/lib/whatsapp';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      type,
      parentWhatsapp,
      studentName,
      className,
      monthYear,
      amount,
      dueDate,
      receiptNumber,
      paymentDate,
    } = body;

    if (type === 'receipt') {
      const result = await sendWhatsAppTemplate({
        to: parentWhatsapp,
        templateName: 'fee_paid_receipt',
        parameters: [
          studentName,
          className,
          receiptNumber ?? 'REC-2026',
          monthYear ?? 'November 2026',
          String(amount),
          paymentDate ?? new Date().toISOString().split('T')[0],
        ],
      });
      return NextResponse.json(result);
    }

    const result = await sendWhatsAppTemplate({
      to: parentWhatsapp,
      templateName: 'monthly_fee_reminder',
      parameters: [
        studentName,
        className,
        monthYear ?? 'November 2026',
        String(amount),
        dueDate ?? '2026-11-10',
      ],
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
