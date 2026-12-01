import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { DEMO_FEES } from '@/lib/mock-data';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ fees: DEMO_FEES, source: 'demo' });
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
  const { data, error } = await supabaseAdmin
    .from('fees')
    .select('*, students(*, classes(name))')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase fetch fees error:', error);
    return NextResponse.json({ fees: DEMO_FEES, error: error.message, source: 'fallback' });
  }

  const fees = (data ?? []).map((row: Record<string, unknown>) => {
    const student = row.students as Record<string, unknown> | null;
    const cls = student?.classes as Record<string, unknown> | null;
    const status = String(row.status ?? 'unpaid').toLowerCase();
    const amountDue = Number(row.amount_due ?? row.amount ?? 0);
    const amountPaid =
      row.amount_paid !== undefined
        ? Number(row.amount_paid)
        : status === 'paid'
          ? amountDue
          : 0;

    return {
      id: String(row.id),
      student_id: String(row.student_id ?? ''),
      student_name: String(student?.full_name ?? student?.name ?? 'Student'),
      roll_number: String(student?.roll_number ?? '-'),
      class_name: String(cls?.name ?? 'Assigned Class'),
      parent_whatsapp: String(student?.parent_whatsapp ?? student?.phone ?? ''),
      billing_month: String(row.billing_month ?? ''),
      amount_due: amountDue,
      amount_paid: amountPaid,
      status,
      due_date: String(row.due_date ?? ''),
      receipt_number: row.receipt_number ? String(row.receipt_number) : undefined,
    };
  });

  return NextResponse.json({ fees, source: 'supabase' });
}
