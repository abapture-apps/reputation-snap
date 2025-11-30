import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import db from '@/lib/db';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    // In production, set STRIPE_WEBHOOK_SECRET in environment variables
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (webhookSecret) {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } else {
      // For development, parse the event directly (not recommended for production)
      event = JSON.parse(body);
    }
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;

        if (userId && session.subscription) {
          db.prepare(
            'UPDATE users SET is_pro = 1, stripe_subscription_id = ? WHERE id = ?'
          ).run(session.subscription, userId);
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const user = db.prepare('SELECT id FROM users WHERE stripe_customer_id = ?').get(customerId) as { id: number } | undefined;

        if (user) {
          const isActive = subscription.status === 'active';
          db.prepare('UPDATE users SET is_pro = ? WHERE id = ?').run(
            isActive ? 1 : 0,
            user.id
          );
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        const user = db.prepare('SELECT id FROM users WHERE stripe_customer_id = ?').get(customerId) as { id: number } | undefined;

        if (user) {
          db.prepare('UPDATE users SET is_pro = 0, stripe_subscription_id = NULL WHERE id = ?').run(user.id);
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
