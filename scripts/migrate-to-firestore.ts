// Dry run (writes nothing):  npm run migrate
// Copy the records:           npm run migrate -- --apply
// MongoDB is only read.
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import { adminDb } from "@/lib/firebase/admin";
import { migrate } from "@/lib/migration/migrate";

const apply = process.argv.includes("--apply");
await connectDB();
try {
  const reports = await migrate(
    adminDb(),
    (name) => mongoose.connection.db!.collection(name).find({}, { batchSize: 100 }),
    { apply }
  );
  console.log(apply ? "Migration" : "Dry run (nothing was written)");
  console.table(
    reports.map((r) => ({
      collection: r.collection,
      found: r.found,
      [apply ? "imported" : "to import"]: r.imported,
      skipped: r.skipped,
      different: r.different.length,
      failed: r.failed.length,
    }))
  );
  for (const report of reports) {
    for (const failure of report.failed) console.log("FAILED", report.collection, failure.id, failure.reason);
    for (const id of report.different) console.log("DIFFERENT", report.collection, id);
    if (apply) {
      const total = (await adminDb().collection(report.collection).count().get()).data().count;
      console.log(report.collection, "documents now in Firestore:", total);
    }
  }
  if (reports.some((r) => r.failed.length)) process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
