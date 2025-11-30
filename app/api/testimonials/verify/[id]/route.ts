import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const testimonial = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);

    if (!testimonial) {
      return NextResponse.json(
        { error: 'Testimonial not found' },
        { status: 404 }
      );
    }

    db.prepare(
      'UPDATE testimonials SET status = ?, verified_at = CURRENT_TIMESTAMP WHERE id = ?'
    ).run('verified', id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Verify testimonial error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
