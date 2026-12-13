'use client';

import { MailOpen } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Inquiry, InquiryStatus } from '@/types/database.types';

interface InquiriesManagerProps {
  inquiries: Inquiry[];
  onRefresh: () => Promise<void>;
}

export function InquiriesManager({ inquiries, onRefresh }: InquiriesManagerProps) {
  const updateStatus = async (id: string, status: InquiryStatus) => {
    const supabase = createClient();
    await (supabase.from('inquiries') as any).update({ status }).eq('id', id);
    await onRefresh();
  };

  if (inquiries.length === 0) {
    return (
      <div className="rounded-bento border border-slate-200/90 bg-white p-10 text-center text-sm text-ink-secondary">
        No inquiries received yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {inquiries.map((inq) => (
        <div
          key={inq.id}
          className="rounded-bento border border-slate-200/90 bg-white p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <MailOpen className="h-4 w-4 text-brand-blue" />
                <h3 className="text-sm font-bold text-ink-primary">{inq.sender_name}</h3>
                <span className="font-mono text-xs text-ink-muted">
                  &lt;{inq.sender_email}&gt;
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] font-semibold text-brand-blue">
                Interest: {inq.service_interest}
              </p>
            </div>

            <select
              aria-label={`Status inquiry for ${inq.sender_name}`}
              value={inq.status}
              onChange={(e) => updateStatus(inq.id, e.target.value as InquiryStatus)}
              className="rounded-full border border-slate-200 bg-canvas-secondary px-3 py-1 font-mono text-xs font-semibold text-ink-primary outline-none focus:border-brand-blue"
            >
              <option value="unread">unread</option>
              <option value="replied">replied</option>
              <option value="archived">archived</option>
            </select>
          </div>

          <p className="mt-3 rounded-xl bg-canvas-secondary/70 p-3.5 text-sm leading-relaxed text-ink-secondary">
            {inq.message}
          </p>
        </div>
      ))}
    </div>
  );
}