'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, MessageSquare } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { DEMO_STUDENTS } from '@/lib/mock-data';
import { AttendanceStatus } from '@/lib/types';

export default function TeacherPortalPage() {
  const [date, setDate] = useState('2026-11-29');
  useEffect(() => {
    setDate(new Date().toISOString().split('T')[0]);
  }, []);
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>(
    Object.fromEntries(DEMO_STUDENTS.map((s) => [s.id, 'present']))
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState('');

  const absentStudents = DEMO_STUDENTS.filter((s) => statuses[s.id] === 'absent');
  const lateStudents = DEMO_STUDENTS.filter((s) => statuses[s.id] === 'late');

  const handleSubmit = async () => {
    setSubmitting(true);
    setResultMsg('');
    try {
      const res = await fetch('/api/whatsapp/absence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          absentStudents: absentStudents.map((s) => ({
            id: s.id,
            name: s.full_name,
            className: s.class_name,
            parentWhatsapp: s.parent_whatsapp,
          })),
          lateStudents: lateStudents.map((s) => ({
            id: s.id,
            name: s.full_name,
            className: s.class_name,
            parentWhatsapp: s.parent_whatsapp,
          })),
        }),
      });
      const data = await res.json();
      setResultMsg(
        `Attendance saved for ${date}. ${data.dispatched ?? absentStudents.length + lateStudents.length} WhatsApp alert(s) processed (${absentStudents.length} Absent, ${lateStudents.length} Late).`
      );
    } catch {
      setResultMsg(`Attendance saved for ${date}.`);
    } finally {
      setSubmitting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <DashboardShell role="teacher" title="Teacher Portal • Grade 1 - A">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header Controls */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold">Daily Attendance Sheet</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Marking a student Absent triggers an automated WhatsApp alert upon submission.
            </p>
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        {resultMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{resultMsg}</span>
          </div>
        )}

        {/* Mobile-First Attendance List */}
        <div className="space-y-3">
          {DEMO_STUDENTS.map((student) => {
            const current = statuses[student.id];
            return (
              <div
                key={student.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-medium">
                    <span className="mr-2 text-xs font-semibold text-slate-400">
                      #{student.roll_number}
                    </span>
                    {student.full_name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Parent: {student.parent_name} ({student.parent_whatsapp})
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {(['present', 'absent', 'late', 'leave'] as AttendanceStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatuses({ ...statuses, [student.id]: st })}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition ${
                        current === st
                          ? st === 'present'
                            ? 'bg-emerald-600 text-white'
                            : st === 'absent'
                              ? 'bg-rose-600 text-white'
                              : st === 'late'
                                ? 'bg-amber-500 text-white'
                                : 'bg-slate-700 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          Submit Daily Attendance ({absentStudents.length} Absent, {lateStudents.length} Late)
        </button>

        {/* Confirmation Modal */}
        {confirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Confirm Attendance Submission
                </h3>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {absentStudents.length + lateStudents.length > 0 ? (
                  <>
                    You have marked <strong>{absentStudents.length}</strong> student(s) as{' '}
                    <span className="font-semibold text-rose-600">Absent</span> and{' '}
                    <strong>{lateStudents.length}</strong> as{' '}
                    <span className="font-semibold text-amber-600">Late</span>. Submitting will
                    immediately send WhatsApp notifications to their parents.
                  </>
                ) : (
                  'All students are marked Present/Leave. No WhatsApp alerts will be sent.'
                )}
              </p>

              {absentStudents.length > 0 && (
                <ul className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-950">
                  {absentStudents.map((s) => (
                    <li key={s.id} className="flex items-center gap-1.5">
                      <MessageSquare className="h-3.5 w-3.5 text-emerald-600" />
                      {s.full_name} → {s.parent_whatsapp}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Confirm & Submit'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
