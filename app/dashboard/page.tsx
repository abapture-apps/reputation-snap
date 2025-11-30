import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import DashboardClient from './DashboardClient';
import db from '@/lib/db';

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const testimonials = db.prepare(
    'SELECT * FROM testimonials WHERE user_id = ? ORDER BY created_at DESC'
  ).all(user.id);

  return <DashboardClient user={user} initialTestimonials={testimonials} />;
}
