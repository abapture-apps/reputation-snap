import { notFound } from 'next/navigation';
import db from '@/lib/db';
import VerifyClient from './VerifyClient';

interface Testimonial {
  id: string;
  user_id: number;
  client_name: string;
  testimonial_text: string;
  status: string;
  created_at: string;
  verified_at: string | null;
}

export default async function VerifyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const testimonial = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(id) as Testimonial | undefined;

  if (!testimonial) {
    notFound();
  }

  return <VerifyClient testimonial={testimonial} />;
}
