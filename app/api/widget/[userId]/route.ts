import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

interface Testimonial {
  id: string;
  user_id: number;
  client_name: string;
  testimonial_text: string;
  status: string;
  created_at: string;
  verified_at: string | null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const format = request.nextUrl.searchParams.get('format') || 'json';

    const testimonials = db.prepare(
      'SELECT id, client_name, testimonial_text, verified_at FROM testimonials WHERE user_id = ? AND status = ? ORDER BY verified_at DESC'
    ).all(userId, 'verified') as Testimonial[];

    if (format === 'html') {
      const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Testimonials</title>
  <style>
    .testimonials-container {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      max-width: 800px;
      margin: 0 auto;
    }
    .testimonial {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 16px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
    .testimonial-text {
      color: #374151;
      font-size: 16px;
      line-height: 1.6;
      margin-bottom: 12px;
    }
    .testimonial-author {
      color: #6b7280;
      font-size: 14px;
      font-weight: 600;
    }
    .verified-badge {
      display: inline-block;
      background: #10b981;
      color: white;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 12px;
      margin-left: 8px;
    }
  </style>
</head>
<body>
  <div class="testimonials-container">
    ${testimonials.map(t => `
      <div class="testimonial">
        <p class="testimonial-text">"${t.testimonial_text}"</p>
        <div class="testimonial-author">
          ${t.client_name}
          <span class="verified-badge">✓ Verified</span>
        </div>
      </div>
    `).join('')}
  </div>
</body>
</html>`;

      return new NextResponse(html, {
        headers: {
          'Content-Type': 'text/html',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // JSON format
    return NextResponse.json(
      {
        testimonials: testimonials.map(t => ({
          id: t.id,
          clientName: t.client_name,
          testimonialText: t.testimonial_text,
          verifiedAt: t.verified_at,
        }))
      },
      {
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  } catch (error) {
    console.error('Widget error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
