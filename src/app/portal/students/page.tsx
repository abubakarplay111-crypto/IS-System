'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, UserPlus, Users } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { PUBLIC_CLASSES } from '@/lib/mock-data';
import { Student } from '@/lib/types';

export default function StudentsPortalPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    full_name: '',
    roll_number: '',
    class_id: PUBLIC_CLASSES[0]?.id ?? 'c1',
    parent_name: '',
    parent_whatsapp: '',
  });

  const loadStudents = async () => {
    try {
      const res = await fetch('/api/students', { cache: 'no-store' });
      const data = await res.json();
      setStudents(data.students ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setToast('');

    try {
      const res = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? 'Failed to add student.');
        return;
      }

      const selectedClass = PUBLIC_CLASSES.find((c) => c.id === form.class_id);
      setStudents((prev) => [
        {
          ...data.student,
          class_name: selectedClass?.name ?? 'Assigned Class',
        },
        ...prev,
      ]);
      setToast(`Added ${form.full_name} (#${form.roll_number}) to ${selectedClass?.name ?? 'class'}.`);
      setForm({
        full_name: '',
        roll_number: '',
        class_id: PUBLIC_CLASSES[0]?.id ?? 'c1',
        parent_name: '',
        parent_whatsapp: '',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell role="super_admin" title="Student Directory • Add New Student">
      <div className="mx-auto max-w-6xl space-y-6">
        {toast && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              {toast}
            </span>
            <button onClick={() => setToast('')} className="text-xs font-semibold underline">
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Add New Student Form */}
        <form
          onSubmit={handleAddStudent}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mb-4 flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-semibold">Enroll New Student</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <input
              required
              type="text"
              placeholder="Student Full Name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              type="text"
              placeholder="Roll Number (e.g. 105)"
              value={form.roll_number}
              onChange={(e) => setForm({ ...form, roll_number: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <select
              value={form.class_id}
              onChange={(e) => setForm({ ...form, class_id: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {PUBLIC_CLASSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              required
              type="text"
              placeholder="Parent Name"
              value={form.parent_name}
              onChange={(e) => setForm({ ...form, parent_name: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <input
              required
              type="tel"
              pattern="^[1-9][0-9]{7,14}$"
              title="E.164 format without +, e.g. 923001234567"
              placeholder="WhatsApp (923001234567)"
              value={form.parent_whatsapp}
              onChange={(e) => setForm({ ...form, parent_whatsapp: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Enrolling...' : 'Add Student'}
            </button>
          </div>
        </form>

        {/* Student Directory Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-semibold">Enrolled Students ({students.length})</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Roll #</th>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Parent Name</th>
                  <th className="px-4 py-3">WhatsApp (E.164)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-500">
                      Loading students...
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3 font-medium">#{s.roll_number}</td>
                      <td className="px-4 py-3 font-medium">{s.full_name}</td>
                      <td className="px-4 py-3 text-slate-500">{s.class_name}</td>
                      <td className="px-4 py-3">{s.parent_name}</td>
                      <td className="px-4 py-3 font-mono text-xs">{s.parent_whatsapp}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
