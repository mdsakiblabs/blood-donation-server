import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";
import getStripe from "../../config/stripe.js";

const createCheckoutSession = async ({ donor, amount, currency }) => {
  const stripe = getStripe();

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: donor.email,
    client_reference_id: donor._id.toString(),

    line_items: [
      {
        price_data: {
          currency: currency.toLowerCase(),
          product_data: {
            name: "Blood Donation Funding",
            description: "Support the Blood Donation Application",
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],

    metadata: {
      project: "blood-donation",
      donorId: donor._id.toString(),
      donorName: donor.name,
      donorEmail: donor.email,
    },

    payment_intent_data: {
      metadata: {
        project: "blood-donation",
        donorId: donor._id.toString(),
      },
    },

    success_url: `${process.env.CLIENT_URL}/funding/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.CLIENT_URL}/funding/cancel`,
  });

  return session;
};

const getMyFunding = async (donorId) => {
  return await getDB()
    .collection("fundings")
    .find({ donorId: new ObjectId(donorId) })
    .sort({ createdAt: -1 })
    .toArray();
};

const getAllFunding = async () => {
  return await getDB()
    .collection("fundings")
    .find({ status: "paid" })
    .sort({ createdAt: -1 })
    .toArray();
};

const saveSuccessfulFunding = async (session) => {
  if (
    session.metadata?.project !== "blood-donation" ||
    session.payment_status !== "paid" ||
    !ObjectId.isValid(session.metadata?.donorId)
  ) {
    return;
  }

  const fundingData = {
    donorId: new ObjectId(session.metadata.donorId),
    donorName: session.metadata.donorName,
    donorEmail: session.metadata.donorEmail,
    amount: session.amount_total / 100,
    currency: session.currency.toUpperCase(),
    stripeSessionId: session.id,
    paymentIntentId: session.payment_intent,
    status: "paid",
    createdAt: new Date(session.created * 1000),
  };

  await getDB()
    .collection("fundings")
    .updateOne(
      { stripeSessionId: session.id },
      { $setOnInsert: fundingData },
      { upsert: true },
    );
};

export {
  createCheckoutSession,
  getMyFunding,
  saveSuccessfulFunding,
  getAllFunding,
};
