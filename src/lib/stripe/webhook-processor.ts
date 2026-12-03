import type Stripe from 'stripe';
import {
  findUserIdByStripeCustomerOrSub,
  recordBillingEvent,
  upsertSubscriptionFromServer,
} from '@/lib/db/repository';
import { mapStripeStatus, resolvePlanFromStripePriceId } from '@/lib/stripe/stripe-service';
import type { BillingInterval, SubscriptionPlan } from '@/types/domain';

export async function processStripeWebhookEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId || session.client_reference_id;
      if (!userId) return;

      const planMeta = session.metadata?.plan as SubscriptionPlan | undefined;
      const intervalMeta = session.metadata?.interval as BillingInterval | undefined;
      const customerId = typeof session.customer === 'string' ? session.customer : session.customer?.id || null;
      const subscriptionId =
        typeof session.subscription === 'string' ? session.subscription : session.subscription?.id || null;

      await upsertSubscriptionFromServer({
        userId,
        plan: planMeta === 'pro' ? 'pro' : 'starter',
        billingInterval: intervalMeta === 'year' ? 'year' : 'month',
        status: 'active',
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        cancelAtPeriodEnd: false,
      });

      await recordBillingEvent({
        userId,
        stripeEventId: event.id,
        eventType: event.type,
        plan: planMeta || 'starter',
        amountCents: session.amount_total || 0,
        currency: session.currency || 'usd',
        status: 'succeeded',
      });
      break;
    }

    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id || null;
      const userId =
        sub.metadata?.userId || (await findUserIdByStripeCustomerOrSub(customerId, sub.id));
      if (!userId) return;

      const priceId = sub.items?.data?.[0]?.price?.id;
      const resolved = resolvePlanFromStripePriceId(priceId);
      const plan = (sub.metadata?.plan as SubscriptionPlan | undefined) || resolved.plan;
      const interval = (sub.metadata?.interval as BillingInterval | undefined) || resolved.interval;

      const periodEndSec = sub.items?.data?.[0]?.current_period_end;
      const currentPeriodEnd = periodEndSec ? new Date(periodEndSec * 1000).toISOString() : null;

      await upsertSubscriptionFromServer({
        userId,
        plan,
        billingInterval: interval,
        status: mapStripeStatus(sub.status),
        stripeCustomerId: customerId,
        stripeSubscriptionId: sub.id,
        currentPeriodEnd,
        cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
      });
      break;
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription;
      const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id || null;
      const userId =
        sub.metadata?.userId || (await findUserIdByStripeCustomerOrSub(customerId, sub.id));
      if (!userId) return;

      await upsertSubscriptionFromServer({
        userId,
        plan: 'free',
        billingInterval: 'month',
        status: 'canceled',
        stripeCustomerId: customerId,
        stripeSubscriptionId: sub.id,
        cancelAtPeriodEnd: false,
      });

      await recordBillingEvent({
        userId,
        stripeEventId: event.id,
        eventType: event.type,
        plan: 'free',
        amountCents: 0,
        status: 'canceled',
      });
      break;
    }

    case 'invoice.paid': {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId =
        typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id || null;
      const subscriptionId =
        typeof invoice.parent?.subscription_details?.subscription === 'string'
          ? invoice.parent.subscription_details.subscription
          : null;
      const userId = await findUserIdByStripeCustomerOrSub(customerId, subscriptionId);
      if (!userId) return;

      await recordBillingEvent({
        userId,
        stripeEventId: event.id,
        eventType: event.type,
        plan: null,
        amountCents: invoice.amount_paid || 0,
        currency: invoice.currency || 'usd',
        status: 'paid',
        invoiceUrl: invoice.hosted_invoice_url || null,
      });
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId =
        typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id || null;
      const subscriptionId =
        typeof invoice.parent?.subscription_details?.subscription === 'string'
          ? invoice.parent.subscription_details.subscription
          : null;
      const userId = await findUserIdByStripeCustomerOrSub(customerId, subscriptionId);
      if (!userId) return;

      await upsertSubscriptionFromServer({
        userId,
        plan: 'starter',
        billingInterval: 'month',
        status: 'past_due',
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
      });

      await recordBillingEvent({
        userId,
        stripeEventId: event.id,
        eventType: event.type,
        plan: null,
        amountCents: invoice.amount_due || 0,
        currency: invoice.currency || 'usd',
        status: 'failed',
        invoiceUrl: invoice.hosted_invoice_url || null,
      });
      break;
    }
  }
}
