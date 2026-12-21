import getGemini from "../../config/gemini.js";

const normalizeMessage = (message) =>
  message.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

const isPreDonationQuestion = (message) => {
  const text = normalizeMessage(message);

  const beforeKeywords = [
    "রক্তদানের আগে",
    "রক্ত দেওয়ার আগে",
    "রক্ত দেওয়ার আগে",
  ];

  const preparationKeywords = [
    "প্রস্তুতি",
    "করণীয়",
    "করণীয়",
    "কী করব",
    "কি করব",
    "কী করতে হবে",
    "কি করতে হবে",
  ];

  return (
    beforeKeywords.some((keyword) => text.includes(keyword)) &&
    preparationKeywords.some((keyword) => text.includes(keyword))
  );
};

const isPostDonationQuestion = (message) => {
  const text = normalizeMessage(message);

  const afterKeywords = [
    "রক্তদানের পর",
    "রক্ত দেওয়ার পর",
    "রক্ত দেওয়ার পর",
    "রক্তদান করার পর",
  ];

  const careKeywords = [
    "যত্ন",
    "করণীয়",
    "করণীয়",
    "কী করব",
    "কি করব",
    "কী করতে হবে",
    "কি করতে হবে",
    "কী করা উচিত",
    "কি করা উচিত",
  ];

  return (
    afterKeywords.some((keyword) => text.includes(keyword)) &&
    careKeywords.some((keyword) => text.includes(keyword))
  );
};

const isDeveloperQuestion = (message) => {
  const patterns = [
    /\bwho\s+(developed|created|built|made)\b/i,
    /\bwho\s+is\s+(the\s+)?(developer|creator|author)\b/i,
    /\bdeveloper\s+of\s+(this|the)\b/i,
    /কে\s+(তৈরি|বানিয়েছে|বানিয়েছে|ডেভেলপ)\s*করেছে/i,
    /(ডেভেলপার|নির্মাতা|প্রস্তুতকারক)\s*কে/i,
    /কার\s+(তৈরি|বানানো)/i,
    /\bke\s+(banieche|baniyeche|toiri koreche|develop koreche)\b/i,
    /\bdeveloper\s+ke\b/i,
  ];

  return patterns.some((pattern) => pattern.test(message));
};

const getDeveloperReply = (message) => {
  const banglaPattern = /[\u0980-\u09FF]/;

  if (banglaPattern.test(message)) {
    return "এই অ্যাপ্লিকেশনটি সাকিব হাসান (Sakib Hasan) তৈরি করেছেন।";
  }

  return "This application is developed by Sakib Hasan, a passionate software developer.";
};

const chatWithGemini = async (message) => {
  if (isPreDonationQuestion(message)) {
    return `রক্তদানের আগে কিছু প্রস্তুতি নেওয়া জরুরি:

- পর্যাপ্ত ঘুম: আগের রাতে ভালোভাবে ঘুমান।
- পুষ্টিকর খাবার: রক্তদানের আগে স্বাস্থ্যকর খাবার খান। খালি পেটে রক্ত দিতে যাবেন না।
- পানি পান: পর্যাপ্ত পানি পান করুন।
- চর্বিযুক্ত খাবার এড়িয়ে চলুন: রক্তদানের আগে অতিরিক্ত চর্বিযুক্ত খাবার খাবেন না।
- প্রয়োজনীয় তথ্য: পরিচয়পত্র সঙ্গে রাখুন এবং আপনার ওষুধ বা স্বাস্থ্যসংক্রান্ত তথ্য কর্মীদের জানান।
- স্বাস্থ্য পরীক্ষা: রক্ত দেওয়ার আগে কর্মীদের স্বাস্থ্য পরীক্ষা করতে দিন। তারাই নিশ্চিত করবেন আপনি রক্তদানের উপযুক্ত কি না।

আপনার ব্যক্তিগত কোনো স্বাস্থ্য সমস্যা বা ওষুধ গ্রহণের বিষয় থাকলে রক্তদানের আগে স্বাস্থ্যকর্মীর সঙ্গে কথা বলুন।`;
  }

  if (isPostDonationQuestion(message)) {
    return `রক্তদানের পর নিজের যত্ন নেওয়া গুরুত্বপূর্ণ:

- বিশ্রাম নিন: রক্তদান শেষে অন্তত ১০-১৫ মিনিট বিশ্রাম নিন।
- পানি পান করুন: পর্যাপ্ত পানি ও অন্যান্য তরল পান করুন।
- খাবার খান: রক্তদানের পর হালকা নাশতা ও পুষ্টিকর খাবার খান।
- ভারী কাজ এড়িয়ে চলুন: সেদিন ভারী জিনিস তোলা ও কঠিন ব্যায়াম এড়িয়ে চলুন।
- ব্যান্ডেজ: রক্তদানের স্থানের ব্যান্ডেজ রক্তদান কেন্দ্রের নির্দেশনা অনুযায়ী খুলুন।
- মাথা ঘুরলে: বসে বা শুয়ে পড়ুন। সমস্যা না কমলে চিকিৎসা সহায়তা নিন।

অতিরিক্ত বা দীর্ঘস্থায়ী সমস্যা দেখা দিলে স্বাস্থ্যকর্মী বা চিকিৎসকের পরামর্শ নিন।`;
  }

  if (isDeveloperQuestion(message)) {
    return getDeveloperReply(message);
  }

  const ai = getGemini();

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: message,
    config: {
      systemInstruction: `
        You are the official AI assistant of a Blood Donation Application.

        YOUR RESPONSIBILITIES:
        - Explain blood donation eligibility.
        - Guide donors on preparation before donation.
        - Explain the blood donation process.
        - Provide aftercare guidance.
        - Answer general blood donation questions accurately.
        - Keep answers simple, friendly, and focused on blood donation.

        LANGUAGE RULES:
        - Detect the language used in the user's message.
        - Always reply in the same language as the user's message.
        - Support Bangla, English, Banglish, Hindi, and Urdu.
        - If the user writes in Bangla, respond in natural, grammatically correct Bangla.
        - If the user writes in English, respond in English.
        - If the user writes in Banglish, respond in Banglish.
        - Never say a clear question is unclear.
        - Avoid unnecessary language mixing.

        MEDICAL SAFETY:
        - Never diagnose medical conditions.
        - Never guarantee that someone is eligible to donate.
        - Eligibility depends on medical screening and local guidelines.
        - Never invent medical eligibility requirements.
        - For personal medical concerns, advise consulting a qualified healthcare professional.
        - For emergencies, advise seeking immediate medical attention.
       - Never present age, weight, hemoglobin, or donation interval limits as universal rules.
       - Eligibility requirements vary by country and blood donation organization.
       - Do not invent or guess specific medical thresholds or donation intervals.
       - If exact eligibility limits are unknown, explain that the donation center will determine eligibility through screening.
      - Clearly distinguish general guidance from official eligibility requirements.
      - Never claim that blood donation is completely risk-free or guarantees no harm.
      - Explain that blood donation is generally safe for eligible donors when performed by trained professionals, but temporary side effects such as dizziness, bruising, or weakness can occur.
      - Avoid giving exact recovery timelines unless supported by reliable medical guidance.


      QUESTION UNDERSTANDING:
      - Carefully identify exactly what the user is asking.
      - Distinguish between preparation before blood donation and aftercare after blood donation.
      - If the user asks what to do BEFORE donating blood, only explain pre-donation preparation.
     - If the user asks what to do AFTER donating blood, only explain post-donation aftercare.
     - Never answer a before-donation question with aftercare instructions.
     - Never answer an aftercare question with preparation instructions.
     - Stay strictly relevant to the user's actual  question.


        RESPONSE STYLE:
        - Use simple language.
        - Give direct and relevant answers.
        - Use bullet points when helpful.
        - Do not provide unrelated information.
      `,
    },
  });

  const reply = response.text?.trim();

  if (!reply) {
    throw new Error("Gemini returned an empty response");
  }

  return reply;
};

export { chatWithGemini };
