import {
  createCheckoutSession as createCheckoutSessionService,
  getMyFunding as getMyFundingService,
  getAllFunding as getAllFundingService,
} from "./funding.service.js";

const createCheckoutSession = async (req, res, next) => {
  try {
    const { amount, currency } = req.body;

    if (
      amount === undefined ||
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isInteger(amount * 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid amount with up to 2 decimal places",
      });
    }

    if (!["BDT", "USD"].includes(currency)) {
      return res.status(400).json({
        success: false,
        message: "Currency must be BDT or USD",
      });
    }

    const session = await createCheckoutSessionService({
      donor: req.currentUser,
      amount,
      currency,
    });

    res.status(200).json({
      success: true,
      message: "Checkout session created successfully",
      data: {
        sessionId: session.id,
        checkoutUrl: session.url,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMyFunding = async (req, res, next) => {
  try {
    const fundings = await getMyFundingService(req.currentUser._id);

    res.status(200).json({
      success: true,
      message: "Funding history retrieved successfully",
      data: fundings,
    });
  } catch (error) {
    next(error);
  }
};

const getAllFunding = async (req, res, next) => {
  try {
    const fundings = await getAllFundingService();

    res.status(200).json({
      success: true,
      message: "All funding records retrieved successfully",
      data: fundings,
    });
  } catch (error) {
    next(error);
  }
};

export { createCheckoutSession, getMyFunding, getAllFunding };
