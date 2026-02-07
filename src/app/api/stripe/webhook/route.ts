import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

function getStripeClient() {
    return new Stripe(process.env.STRIPE_SECRET_KEY!);
}

function getSupabaseClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
}

export async function POST(request: NextRequest) {
    const stripe = getStripeClient();
    const supabase = getSupabaseClient();

    const body = await request.text();
    const signature = request.headers.get("stripe-signature")!;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (err) {
        console.error("Webhook signature verification failed:", err);
        return NextResponse.json(
            { error: "Webhook signature verification failed" },
            { status: 400 }
        );
    }

    try {
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object as Stripe.Checkout.Session;
                const userId = session.metadata?.userId;
                const customerId = session.customer as string;
                const subscriptionId = session.subscription as string;

                if (userId && subscriptionId) {
                    // Get subscription details - use any to handle SDK type differences
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const subscription = await stripe.subscriptions.retrieve(subscriptionId) as any;

                    // Upsert subscription in database
                    await supabase.from("subscriptions").upsert({
                        user_id: userId,
                        stripe_customer_id: customerId,
                        stripe_subscription_id: subscriptionId,
                        tier: "pro",
                        status: "active",
                        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
                        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
                    }, {
                        onConflict: "user_id",
                    });
                }
                break;
            }

            case "customer.subscription.updated": {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const subscription = event.data.object as any;
                const userId = subscription.metadata?.userId;

                if (userId) {
                    await supabase
                        .from("subscriptions")
                        .update({
                            status: subscription.status === "active" ? "active" : "inactive",
                            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
                            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
                        })
                        .eq("stripe_subscription_id", subscription.id);
                }
                break;
            }

            case "customer.subscription.deleted": {
                const subscription = event.data.object as Stripe.Subscription;

                await supabase
                    .from("subscriptions")
                    .update({
                        status: "canceled",
                        tier: "free",
                    })
                    .eq("stripe_subscription_id", subscription.id);
                break;
            }

            case "invoice.payment_succeeded": {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const invoice = event.data.object as any;
                const subscriptionId = typeof invoice.subscription === "string"
                    ? invoice.subscription
                    : invoice.subscription?.id;

                if (subscriptionId) {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const subscription = await stripe.subscriptions.retrieve(subscriptionId) as any;

                    await supabase
                        .from("subscriptions")
                        .update({
                            status: "active",
                            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
                            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
                        })
                        .eq("stripe_subscription_id", subscriptionId);
                }
                break;
            }

            case "invoice.payment_failed": {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const invoice = event.data.object as any;
                const subscriptionId = typeof invoice.subscription === "string"
                    ? invoice.subscription
                    : invoice.subscription?.id;

                if (subscriptionId) {
                    await supabase
                        .from("subscriptions")
                        .update({
                            status: "past_due",
                        })
                        .eq("stripe_subscription_id", subscriptionId);
                }
                break;
            }
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("Webhook handler error:", error);
        return NextResponse.json(
            { error: "Webhook handler failed" },
            { status: 500 }
        );
    }
}
