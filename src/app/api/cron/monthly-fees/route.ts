import { NextResponse } from 'next/server';
import { DEMO_FEES } from '@/lib/mock-data';
import { sendWhatsAppTemplate } from '@/lib/whatsapp';

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');

  if (secret && authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const pendingFees = DEMO_FEES.filter((f) => f.status !== 'paid');

  const results = await Promise.all(
    pendingFees.map((fee) => {
      const balance = fee.amount_due - fee.amount_paid;
      return sendWhatsAppTemplate({
        to: fee.parent_whatsapp,
        templateName: 'monthly_fee_reminder',
        parameters: [
          fee.student_name,
          fee.class_name,
          'November 2026',
          balance.toLocaleString(),
          fee.due_date,
        ],
      });
    })
  );

  return NextResponse.json({
    totalPending: pendingFees.length,
    dispatched: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
  });
}
