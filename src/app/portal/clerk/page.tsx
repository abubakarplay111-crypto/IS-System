'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCircle2, Printer } from 'lucide-react';
import { DashboardShell } from '@/components/DashboardShell';
import { FeeRecord, FeeStatus } from '@/lib/types';

export default function ClerkPortalPage() {
  const router = useRouter();
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [receipt, setReceipt] = useState<FeeRecord | null>(null);
  const [toast, setToast] = useState('');

  const loadFees = async () => {
    try {
      const res = await fetch('/api/fees', { cache: 'no-store' });
      const data = await res.json();
      setFees(data.fees ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFees();
  }, []);

  const updateStatus = async (id: string, nextStatus: FeeStatus) => {
    const target = fees.find((f) => f.id === id);
    if (!target) return;

    const normalizedStatus = nextStatus.toLowerCase() as FeeStatus;

    if (normalizedStatus === 'paid') {
      const res = await fetch('/api/fees/mark-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feeId: target.id,
          studentName: target.student_name,
          className: target.class_name,
          parentWhatsapp: target.parent_whatsapp,
          amountDue: target.amount_due,
          monthYear: 'November 2026',
          receiptNumber: target.receipt_number,
        }),
      });
      const data = await res.json();

      setFees((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                status: 'paid',
                amount_paid: f.amount_due,
                receipt_number: data.receiptNumber ?? f.receipt_number,
              }
            : f
        )
      );
      setToast(`Marked Paid & sent Official WhatsApp Receipt for ${target.student_name}.`);
      router.refresh();
      return;
    }

    setFees((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              status: normalizedStatus,
              amount_paid: normalizedStatus === 'unpaid' ? 0 : f.amount_paid,
            }
          : f
      )
    );
  };

  const sendReminder = async (fee: FeeRecord) => {
    const balance = fee.amount_due - fee.amount_paid;
    await fetch('/api/whatsapp/fee', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'reminder',
        parentWhatsapp: fee.parent_whatsapp,
        studentName: fee.student_name,
        className: fee.class_name,
        monthYear: 'November 2026',
        amount: balance.toLocaleString(),
        dueDate: fee.due_date,
      }),
    });
    setToast(`Monthly Fee Reminder sent via WhatsApp for ${fee.student_name}.`);
  };

  return (
    <DashboardShell role="clerk" title="Accountant / Clerk • Fee Management">
      <div className="mx-auto max-w-5xl space-y-6">
        {toast && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              {toast}
            </span>
            <button onClick={() => setToast('')} className="text-xs font-semibold underline">
              Dismiss
            </button>
          </div>
        )}
        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {fees.map((fee) => (
            <div
              key={fee.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    <span className="mr-1.5 text-xs text-slate-400">#{fee.roll_number}</span>
                    {fee.student_name}
                  </p>
                  <p className="text-xs text-slate-500">{fee.class_name}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    fee.status === 'paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : fee.status === 'unpaid'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {fee.status}
                </span>
              </div>
              <p className="mt-2 text-sm font-bold">Rs. {fee.amount_due.toLocaleString()}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <select
                  value={fee.status}
                  onChange={(e) => updateStatus(fee.id, e.target.value as FeeStatus)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="paid">Paid</option>
                  <option value="partial">Partial</option>
                  <option value="unpaid">Unpaid</option>
                </select>
                {fee.status !== 'paid' && (
                  <button
                    type="button"
                    onClick={() => sendReminder(fee)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    Reminder
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setReceipt(fee)}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium dark:border-slate-700"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Receipt
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 md:block">
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Roll #</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Amount Due</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {fees.map((fee) => (
                  <tr key={fee.id}>
                    <td className="px-4 py-3 font-medium">#{fee.roll_number}</td>
                    <td className="px-4 py-3">{fee.student_name}</td>
                    <td className="px-4 py-3 text-slate-500">{fee.class_name}</td>
                    <td className="px-4 py-3 font-semibold">Rs. {fee.amount_due.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          fee.status === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : fee.status === 'unpaid'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {fee.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <select
                        value={fee.status}
                        onChange={(e) => updateStatus(fee.id, e.target.value as FeeStatus)}
                        className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="paid">Paid</option>
                        <option value="partial">Partial</option>
                        <option value="unpaid">Unpaid</option>
                      </select>
                      {fee.status !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => sendReminder(fee)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                        >
                          <Bell className="h-3.5 w-3.5" />
                          Send Reminder
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setReceipt(fee)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Printable Receipt Modal */}
        {receipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
              <h3 className="text-lg font-bold">Fee Receipt</h3>
              <p className="text-xs text-slate-500">
                Receipt #: {receipt.receipt_number ?? 'PENDING'}
              </p>
              <div className="mt-4 space-y-2 border-y border-slate-200 py-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Student:</span>
                  <span className="font-medium">{receipt.student_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Class:</span>
                  <span>{receipt.class_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount Due:</span>
                  <span>Rs. {receipt.amount_due.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Amount Paid:</span>
                  <span>Rs. {receipt.amount_paid.toLocaleString()}</span>
                </div>
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
                >
                  Print Receipt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
