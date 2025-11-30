# ReputationSnap

A modern SaaS application for collecting, verifying, and displaying client testimonials.

## Features

- **Landing Page**: Beautiful landing page explaining the value proposition
- **Authentication**: Email/password authentication stored securely in SQLite
- **Dashboard**: Manage testimonials with an intuitive interface
- **Verification System**: Generate verification links for clients to approve testimonials
- **Public Verify Page**: Clients can approve testimonials with one click
- **Widget API**: Embed verified testimonials anywhere (JSON/HTML formats)
- **Stripe Billing**: Pro plan subscription at $9/month

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
- **Database**: SQLite with better-sqlite3
- **Authentication**: bcryptjs for password hashing, cookie-based sessions
- **Payments**: Stripe Checkout and Webhooks
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Stripe account (for billing features)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd reputation-snap
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
```env
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
SESSION_SECRET=your_random_session_secret_at_least_32_characters
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret (optional for development)
```

4. Initialize the database:
```bash
npm run db:init
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Creating an Account

1. Navigate to the homepage
2. Click "Get Started" or "Sign Up"
3. Enter your email and password
4. You'll be redirected to your dashboard

### Adding Testimonials

1. Click "Add New Testimonial" in your dashboard
2. Enter the client name and testimonial text
3. Click "Add Testimonial"
4. Copy the verification link and send it to your client

### Verifying Testimonials

1. Client clicks the verification link
2. Reviews the testimonial
3. Clicks "Approve & Verify"
4. Testimonial status updates to "Verified"

### Using the Widget API

Verified testimonials are available via the widget API:

**JSON Format:**
```
GET /api/widget/[userId]
```

**HTML Format:**
```
GET /api/widget/[userId]?format=html
```

Example:
```javascript
// Fetch testimonials as JSON
fetch('http://localhost:3000/api/widget/1')
  .then(res => res.json())
  .then(data => console.log(data.testimonials));
```

### Upgrading to Pro

1. Click "Upgrade to Pro" in the dashboard
2. Complete the Stripe Checkout process
3. Enjoy unlimited testimonials and all pro features

## Project Structure

```
reputation-snap/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── auth/            # Authentication endpoints
│   │   ├── billing/         # Stripe billing
│   │   ├── testimonials/    # Testimonial management
│   │   └── widget/          # Public widget API
│   ├── billing/             # Billing page
│   ├── dashboard/           # User dashboard
│   ├── login/               # Login page
│   ├── signup/              # Signup page
│   ├── verify/              # Public verification pages
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Landing page
├── lib/                     # Shared utilities
│   ├── auth.ts              # Authentication functions
│   ├── db.ts                # Database setup
│   └── stripe.ts            # Stripe configuration
├── scripts/                 # Utility scripts
│   └── init-db.js          # Database initialization
└── public/                  # Static assets
```

## Database Schema

### Users Table
- `id`: Primary key
- `email`: Unique email address
- `password`: Hashed password
- `is_pro`: Boolean for Pro subscription status
- `stripe_customer_id`: Stripe customer ID
- `stripe_subscription_id`: Stripe subscription ID
- `created_at`: Timestamp

### Testimonials Table
- `id`: Unique nanoid (10 chars)
- `user_id`: Foreign key to users
- `client_name`: Name of the client
- `testimonial_text`: The testimonial content
- `status`: 'pending' or 'verified'
- `created_at`: Timestamp
- `verified_at`: Timestamp when verified

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Yes |
| `NEXT_PUBLIC_BASE_URL` | Base URL of the app | Yes |
| `SESSION_SECRET` | Secret for session encryption | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | No (for production) |

## Stripe Setup

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Stripe Dashboard
3. The Pro plan uses price ID: `price_1SZ8mW15KrVrjC430N0f4X`
4. For webhooks (production):
   - Set up webhook endpoint: `/api/billing/webhook`
   - Subscribe to events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Initialize/reset database
npm run db:init
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

Note: For production, you may want to use a more robust database like PostgreSQL instead of SQLite.

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.