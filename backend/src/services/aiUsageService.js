import AiUsage from "../models/AiUsage.js";

const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 20);

export async function consumeAiUsage(companyId) {
  const day = new Date().toISOString().slice(0,10);
  const usage = await AiUsage.findOneAndUpdate(
    { companyId, day },
    { $inc: { count: 1 } },
    { upsert: true, new: true }
  );

  if (usage.count > DAILY_LIMIT) {
    await AiUsage.updateOne({ _id: usage._id }, { $inc: { count: -1 } });
    return { allowed: false, limit: DAILY_LIMIT, used: DAILY_LIMIT };
  }

  return { allowed: true, limit: DAILY_LIMIT, used: usage.count };
}
