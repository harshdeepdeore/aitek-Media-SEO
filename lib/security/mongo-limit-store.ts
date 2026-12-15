// Rate limit counters in MongoDB, shared by every server instance.
// Needs MongoDB 4.2 or later (pipeline updates). Old counters are removed by a TTL index.

import connectDB from "@/lib/db";
import type { Hit, LimitStore } from "@/lib/security/rate-limit";

const COLLECTION = "ratelimits";
const TIMEOUT_MS = 4000;

interface Counter {
  _id: string;
  count: number;
  resetAt: Date;
}

let indexRequested = false;

async function counters() {
  const mongoose = await connectDB();
  const collection = mongoose.connection.db!.collection<Counter>(COLLECTION);
  if (!indexRequested) {
    indexRequested = true;
    collection.createIndex({ resetAt: 1 }, { expireAfterSeconds: 0 }).catch((error) => {
      indexRequested = false;
      console.error("Rate limit index not created:", error);
    });
  }
  return collection;
}

// A database that does not answer must not leave the request hanging.
function withTimeout<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Rate limit storage timed out")), TIMEOUT_MS);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}

export const mongoLimitStore: LimitStore = {
  hit: (key, windowMs) =>
    withTimeout(
      (async (): Promise<Hit> => {
        const collection = await counters();
        const now = new Date();
        const live = { $gt: ["$resetAt", now] };
        const update = () =>
          collection.findOneAndUpdate(
            { _id: key },
            [
              {
                $set: {
                  count: { $cond: [live, { $add: ["$count", 1] }, 1] },
                  resetAt: { $cond: [live, "$resetAt", new Date(now.getTime() + windowMs)] },
                },
              },
            ],
            { upsert: true, returnDocument: "after" }
          );
        // Two first requests can collide while creating the counter; the second try finds it.
        const counter = await update().catch((error) => {
          if (error?.code === 11000) return update();
          throw error;
        });
        if (!counter) throw new Error("Rate limit counter was not saved");
        return { count: counter.count, resetAt: counter.resetAt.getTime() };
      })()
    ),
  undo: (key) =>
    withTimeout(
      (async () => {
        await (await counters()).updateOne({ _id: key, count: { $gt: 0 } }, { $inc: { count: -1 } });
      })()
    ),
  clear: (key) =>
    withTimeout(
      (async () => {
        await (await counters()).deleteOne({ _id: key });
      })()
    ),
};
