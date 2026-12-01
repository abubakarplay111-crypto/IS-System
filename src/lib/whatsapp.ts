const E164_REGEX = /^[1-9][0-9]{7,14}$/;

export type WhatsAppTemplateName =
  | 'student_absent_alert'
  | 'student_late_alert'
  | 'monthly_fee_reminder'
  | 'fee_paid_receipt';

export function isValidE164(phone: string): boolean {
  return E164_REGEX.test(phone.trim());
}

function buildTestTextBody(templateName: WhatsAppTemplateName, parameters: string[]): string {
  switch (templateName) {
    case 'student_absent_alert': {
      const [studentName, date] = parameters;
      return `Islamabad Schools (& Colleges) - Attendance Alert: ${studentName} was marked Absent on ${date}.`;
    }
    case 'student_late_alert': {
      const [studentName, className, date] = parameters;
      return `⏰ *Late Arrival Notice — Islamabad Schools (& Colleges)*\nDear Parent, your child *${studentName}* (Class *${className}*) arrived *Late* to school today (*${date}*). Please ensure punctual arrival.`;
    }
    case 'monthly_fee_reminder': {
      const [studentName, className, monthYear, amount, dueDate] = parameters;
      return `💳 *Monthly Fee Reminder — Islamabad Schools (& Colleges)*\nDear Parent, the monthly tuition fee for *${studentName}* (Class *${className}*) for *${monthYear}* is currently *Unpaid*.\n• Amount Due: *PKR ${amount}*\n• Due Date: *${dueDate}*\nPlease submit the dues at the school accounts office before the deadline. Ignore if already paid.`;
    }
    case 'fee_paid_receipt': {
      const [studentName, className, receiptNo, monthYear, amount, paymentDate] = parameters;
      return `✅ *Official Fee Receipt — Islamabad Schools (& Colleges)*\nDear Parent, we have received the fee payment for *${studentName}* (Class *${className}*).\n• Receipt No: *${receiptNo}*\n• Month: *${monthYear}*\n• Amount Paid: *PKR ${amount}*\n• Payment Date: *${paymentDate}*\n• Status: *PAID*\nThank you for your timely payment.`;
    }
  }
}

export async function sendWhatsAppTemplate({
  to,
  templateName,
  parameters,
}: {
  to: string;
  templateName: WhatsAppTemplateName;
  parameters: string[];
}): Promise<{ ok: boolean; mode: 'live' | 'dry-run'; error?: string }> {
  const overrideNumber = process.env.WHATSAPP_TEST_OVERRIDE_NUMBER?.trim();
  const recipient = overrideNumber || to;

  if (overrideNumber) {
    console.info(
      `[WhatsApp Test Override] Original parent number: ${to} -> Overridden to: ${overrideNumber}`
    );
  }

  if (!isValidE164(recipient)) {
    return { ok: false, mode: 'dry-run', error: `Invalid E.164 phone number: ${recipient}` };
  }

  const token = process.env.WHATSAPP_API_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.WHATSAPP_API_VERSION ?? 'v21.0';

  if (!token || !phoneId) {
    console.info(
      `[WhatsApp Dry-Run] To: ${recipient} | Template: ${templateName} | Params:`,
      parameters
    );
    return { ok: true, mode: 'dry-run' };
  }

  const payload = overrideNumber
    ? {
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'text',
        text: { body: buildTestTextBody(templateName, parameters) },
      }
    : {
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'template',
        template: {
          name: templateName,
          language: { code: 'en' },
          components: [
            {
              type: 'body',
              parameters: parameters.map((text) => ({ type: 'text', text })),
            },
          ],
        },
      };

  const res = await fetch(`https://graph.facebook.com/${version}/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => null);
  console.log('META RAW RESPONSE:', res.status, data);

  if (!res.ok) {
    return { ok: false, mode: 'live', error: JSON.stringify(data) };
  }

  return { ok: true, mode: 'live' };
}
