import "server-only";
import Stripe from "stripe";

let client: Stripe | undefined;

export const getStripe = () => {
  if (!client) {
    const secretKey = process.env.STRIPE_SECRET_KEY;

    if (!secretKey) {
      throw new Error("Missing environment variable STRIPE_SECRET_KEY");
    }

    client = new Stripe(secretKey, {
      maxNetworkRetries: 2
    });
  }

  return client;
};
