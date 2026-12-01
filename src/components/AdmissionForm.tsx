'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { PUBLIC_CLASSES } from '@/lib/mock-data';

export function AdmissionForm({ admissionsOpen }: { admissionsOpen: boolean }) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    studentName: '',
    parentName: '',
    parentPhone: '',
    targetGrade: PUBLIC_CLASSES[0]?.name ?? 'Grade 1 - A',
    previousSchool: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (!admissionsOpen) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
        <p className="font-medium text-slate-700">Admissions are currently closed.</p>
        <p className="mt-1 text-sm text-slate-500">Please check back next term or contact the admissions office.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-lg font-semibold text-slate-900">Inquiry Received</h3>
        <p className="mt-1 text-sm text-slate-600">
          Thank you, {form.parentName}. Our admissions office will contact you on{' '}
          <span className="font-medium text-slate-900">{form.parentPhone}</span> within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setForm({
              studentName: '',
              parentName: '',
              parentPhone: '',
              targetGrade: PUBLIC_CLASSES[0]?.name ?? 'Grade 1 - A',
              previousSchool: '',
              notes: '',
            });
          }}
          className="mt-4 text-sm font-medium text-emerald-700 hover:underline"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
            Student Full Name *
          </label>
          <input
            required
            type="text"
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
            placeholder="e.g. Zainab Ali"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
            Parent / Guardian Name *
          </label>
          <input
            required
            type="text"
            value={form.parentName}
            onChange={(e) => setForm({ ...form, parentName: e.target.value })}
            placeholder="e.g. Tariq Ali"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
            WhatsApp Number (E.164) *
          </label>
          <input
            required
            type="tel"
            pattern="^[1-9][0-9]{7,14}$"
            title="Enter digits only with country code, e.g. 923001234567"
            value={form.parentPhone}
            onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
            placeholder="923001234567"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
            Target Grade *
          </label>
          <select
            value={form.targetGrade}
            onChange={(e) => setForm({ ...form, targetGrade: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
          >
            {PUBLIC_CLASSES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-600">
          Previous School (Optional)
        </label>
        <input
          type="text"
          value={form.previousSchool}
          onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
          placeholder="Name of previous institution"
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20"
        />
      </div>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
      >
        <Send className="h-4 w-4" />
        Submit Admission Inquiry
      </button>
    </form>
  );
}
