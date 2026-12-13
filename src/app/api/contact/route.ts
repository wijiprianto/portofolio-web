import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

async function sendDiscordNotification(payload: {
  sender_name: string;
  sender_email: string;
  service_interest: string;
  message: string;
}) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'Portfolio Inquiry Bot',
        embeds: [
          {
            title: '📩 New Project Inquiry Received!',
            color: 0x2563eb, // brand-blue
            fields: [
              {
                name: '👤 Sender Name',
                value: payload.sender_name,
                inline: true,
              },
              {
                name: '📧 Email',
                value: payload.sender_email,
                inline: true,
              },
              {
                name: '🎯 Service Package',
                value: payload.service_interest,
                inline: false,
              },
              {
                name: '📝 Project Brief',
                value:
                  payload.message.length > 1000
                    ? `${payload.message.slice(0, 997)}...`
                    : payload.message,
                inline: false,
              },
            ],
            footer: {
              text: 'Wiji Prianto Portfolio CMS',
            },
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
  } catch (err) {
    // Jangan gagalkan request utama jika webhook Discord error
    console.error('Discord webhook failed:', err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sender_name = String(body.sender_name || '').trim();
    const sender_email = String(body.sender_email || '').trim();
    const service_interest = String(
      body.service_interest || 'General Collaboration'
    ).trim();
    const message = String(body.message || '').trim();

    if (!sender_name || !sender_email.includes('@') || message.length < 6) {
      return NextResponse.json(
        {
          error:
            'Please provide a valid name, email, and message (min 6 chars).',
        },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const { error } = await (supabase.from('inquiries') as any).insert({
      sender_name,
      sender_email,
      service_interest,
      message,
      status: 'unread',
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Kirim alert real-time ke Discord (opsional jika DISCORD_WEBHOOK_URL diset)
    await sendDiscordNotification({
      sender_name,
      sender_email,
      service_interest,
      message,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Failed to submit inquiry' },
      { status: 500 }
    );
  }
}