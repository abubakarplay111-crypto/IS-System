import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendWhatsAppTemplate } from '@/lib/whatsapp';

interface StudentAlertPayload {
  id: string;
  name: string;
  className?: string;
  parentWhatsapp: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const date: string = body.date ?? new Date().toISOString().split('T')[0];
    const absentStudents: StudentAlertPayload[] = Array.isArray(body.absentStudents)
      ? body.absentStudents
      : [];
    const lateStudents: StudentAlertPayload[] = Array.isArray(body.lateStudents)
      ? body.lateStudents
      : [];

    // Persist to Supabase public.attendance when configured (non-blocking)
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (supabaseUrl && serviceRoleKey) {
        const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);
        const rows = [
          ...absentStudents
            .filter((s) => UUID_REGEX.test(s.id))
            .map((s) => ({ student_id: s.id, date, status: 'absent' })),
          ...lateStudents
            .filter((s) => UUID_REGEX.test(s.id))
            .map((s) => ({ student_id: s.id, date, status: 'late' })),
        ];
        if (rows.length > 0) {
          await supabaseAdmin.from('attendance').upsert(rows, { onConflict: 'student_id,date' });
        }
      }
    } catch (dbErr) {
      console.error('Supabase attendance insert skipped:', dbErr);
    }

    const absentResults = await Promise.all(
      absentStudents.map((student) =>
        sendWhatsAppTemplate({
          to: student.parentWhatsapp,
          templateName: 'student_absent_alert',
          parameters: [student.name, date],
        })
      )
    );

    const lateResults = await Promise.all(
      lateStudents.map((student) =>
        sendWhatsAppTemplate({
          to: student.parentWhatsapp,
          templateName: 'student_late_alert',
          parameters: [student.name, student.className ?? 'Assigned Class', date],
        })
      )
    );

    const allResults = [...absentResults, ...lateResults];

    return NextResponse.json({
      dispatched: allResults.filter((r) => r.ok).length,
      failed: allResults.filter((r) => !r.ok).length,
      results: allResults,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
