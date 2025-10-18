/* eslint-disable @typescript-eslint/no-explicit-any */

import type { Request, Response } from "express";
import Stripe from "stripe";

import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET } from "../../../config";
import AppError from "../../../errors/AppError";
import type { TPurchasePlan } from "../../make_modules/purchasePlan/purchase-plan.interface";
import { purchasePlanService } from "../../make_modules/purchasePlan/purchase-plan.service";
export const stripe = new Stripe(STRIPE_SECRET_KEY as string);
const paymentCheckoutSession = async (payload: TPurchasePlan) => {
  console.log("fdsfgggggggggggggggggggggggggggggggggggggggggggggggggggggggggg", payload);
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: payload.price * 100,
          product_data: { name: payload.name },
        },
        quantity: 1,
      },
    ],
    mode: "payment", // ✅ Required
    success_url: "https://google.com",
    cancel_url: "https://sayedsabbir2000.sobhoy.com/payment-cancel",
    metadata: {
      planData: JSON.stringify(payload) || null,
    },
  });
  return { url: session.url, sessionId: session.id };
};

const webhook = async (req: Request, res: Response) => {
  const sig = req.headers["stripe-signature"] as string;
  const webhookSecret = STRIPE_WEBHOOK_SECRET as string;
  const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  const session: any = event.data.object;
  console.log(".......................................................", session);
  try {
    // const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    // const session: any = event.data.object;

    if (event.type === "checkout.session.completed") {
      const planData = JSON.parse(session.metadata.planData);

      // console.log(".............................", transactionId);
      planData.transactionId = session.payment_intent;

      console.log("hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh", planData);

      // console.log("notun data", session);
      if (planData) {
        try {
          await purchasePlanService.purchasePlanDB(planData);
        } catch (err: any) {
          throw new AppError(500, `Error processing purchase plan: ${err.message}`);
        }
      } else {
        throw new AppError(400, "Missing plan data in session metadata");
      }
    } else {
      throw new AppError(400, "Unsupported event type");
    }

    res.json({ received: true });
  } catch (err: any) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
};

export const paymentController = {
  webhook,
  paymentCheckoutSession,
};
