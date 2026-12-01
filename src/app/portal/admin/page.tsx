'use client';

import { useEffect, useState } from 'react';
import { DollarSign, FileText, Users, AlertCircle } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { DEMO_STUDENTS } from '@/lib/mock-data';
import { FeeRecord } from '@/lib/types';

export default function AdminPortalPage() {
  const [fees, setFees] = useState<FeeRecord[]>([]);

  useEffect(() => {
    fetch('/api/fees', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => setFees(data.fees ?? []))
      .catch(() => {});
  }, []);

  const totalCollected = fees.reduce((acc, f) => acc + f.amount_paid, 0);
  const totalDue = fees
    .filter((f) => f.status !== 'paid')
    .reduce((acc, f) => acc + (f.amount_due - f.amount_paid), 0);

  const auditLogs = [
    { id: '1', actor: 'Clerk (Sara)', action: 'Marked Fee Paid', target: 'Zainab Ali (#101)', time: '10 mins ago' },
    { id: '2', actor: 'Teacher (Ms. Ayesha)', action: 'Submitted Attendance', target: 'Grade 1 - A', time: '1 hour ago' },
    { id: '3', actor: 'Principal (Admin)', action: 'Published Event', target: 'Science Exhibition', time: 'Yesterday' },
  ];

  return (
    <DashboardShell role="super_admin" title="CEO & Principal • Super Admin Overview">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Total Collected</span>
              <DollarSign className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">Rs. {totalCollected.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Pending Dues</span>
              <AlertCircle className="h-4 w-4 text-rose-600" />
            </div>
            <p className="mt-2 text-2xl font-bold text-rose-600">Rs. {totalDue.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Active Students</span>
              <Users className="h-4 w-4 text-slate-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{DEMO_STUDENTS.length}</p>
          </div>
        </div>

        {/* Activity Audit Logs */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center gap-2">
            <FileText className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-semibold">Activity Audit Logs</h2>
          </div>
          <div className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                <div>
                  <span className="font-medium">{log.actor}</span>{' '}
                  <span className="text-slate-500">{log.action}</span>{' '}
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">{log.target}</span>
                </div>
                <span className="text-xs text-slate-400">{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
