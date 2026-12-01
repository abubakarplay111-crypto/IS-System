import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { DEMO_STUDENTS } from '@/lib/mock-data';
import { isValidE164 } from '@/lib/whatsapp';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ students: DEMO_STUDENTS, source: 'demo' });
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
  const { data, error } = await supabaseAdmin
    .from('students')
    .select('*, classes(name)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Supabase fetch students error:', error);
    return NextResponse.json({ students: DEMO_STUDENTS, error: error.message, source: 'fallback' });
  }

  const students = (data ?? []).map((row: Record<string, unknown>) => {
    const cls = row.classes as Record<string, unknown> | null;
    return {
      id: String(row.id),
      roll_number: String(row.roll_number ?? ''),
      full_name: String(row.full_name ?? ''),
      class_id: String(row.class_id ?? ''),
      class_name: String(cls?.name ?? 'Assigned Class'),
      parent_name: String(row.parent_name ?? ''),
      parent_whatsapp: String(row.parent_whatsapp ?? ''),
      is_active: Boolean(row.is_active ?? true),
    };
  });

  return NextResponse.json({ students, source: 'supabase' });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { roll_number, full_name, class_id, parent_name, parent_whatsapp } = body;

    if (!roll_number || !full_name || !class_id || !parent_name || !parent_whatsapp) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    if (!isValidE164(parent_whatsapp)) {
      return NextResponse.json(
        { error: 'Parent WhatsApp must be in E.164 format without +, e.g. 923001234567.' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json({
        ok: true,
        source: 'demo',
        student: {
          id: `s-${Date.now()}`,
          roll_number,
          full_name,
          class_id,
          parent_name,
          parent_whatsapp,
          is_active: true,
        },
      });
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
    const { data, error } = await supabaseAdmin
      .from('students')
      .insert({
        roll_number,
        full_name,
        class_id,
        parent_name,
        parent_whatsapp,
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, source: 'supabase', student: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
