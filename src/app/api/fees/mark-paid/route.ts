import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendWhatsAppTemplate } from '@/lib/whatsapp';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      feeId,
      studentName,
      className,
      parentWhatsapp,
      amountDue,
      monthYear = 'November 2026',
      receiptNumber,
    } = body;

    const finalReceipt =
      receiptNumber ?? `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const paidAt = new Date().toISOString();

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const isUuid =
      typeof feeId === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(feeId);

    if (supabaseUrl && serviceRoleKey && isUuid) {
      const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
      const { error } = await supabaseAdmin
        .from('fees')
        .update({
          status: 'paid',
        })
        .eq('id', feeId);

      if (error) {
        console.error('Supabase fee update error:', error);
        return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
      }
    }

    const whatsapp = await sendWhatsAppTemplate({
      to: parentWhatsapp,
      templateName: 'fee_paid_receipt',
      parameters: [
        studentName,
        className,
        finalReceipt,
        monthYear,
        Number(amountDue).toLocaleString(),
        paidAt.split('T')[0],
      ],
    });

    return NextResponse.json({
      ok: true,
      status: 'paid',
      receiptNumber: finalReceipt,
      paidAt,
      whatsapp,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload' }, { status: 400 });
  }
}
