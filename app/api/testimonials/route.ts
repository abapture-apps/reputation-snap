import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { nanoid } from 'nanoid';

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const testimonials = db.prepare(
      'SELECT * FROM testimonials WHERE user_id = ? ORDER BY created_at DESC'
    ).all(user.id);

    return NextResponse.json({ testimonials });
  } catch (error) {
    console.error('Get testimonials error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { clientName, testimonialText } = await request.json();

    if (!clientName || !testimonialText) {
      return NextResponse.json(
        { error: 'Client name and testimonial text are required' },
        { status: 400 }
      );
    }

    const id = nanoid(10);

    db.prepare(
      'INSERT INTO testimonials (id, user_id, client_name, testimonial_text) VALUES (?, ?, ?, ?)'
    ).run(id, user.id, clientName, testimonialText);

    const testimonial = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id);

    return NextResponse.json(
      { testimonial },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create testimonial error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
