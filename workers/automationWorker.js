import { connect } from "../db/mongo.js";
import { loginToSite } from "../controller/lotusAutomation.js";

export async function pollAutomation() {
    // console.log("trying")
  try {
    const db = await connect();
    const betsCol = db.collection("bets");
    const unplacedBets = await betsCol.find({ puppeteerPlaced: { $ne: true } }).toArray();

    if (unplacedBets.length > 0) {
      console.log(`🤖 Running Puppeteer automation for ${unplacedBets.length} bets`);
      await loginToSite(unplacedBets);

      for (const bet of unplacedBets) {
        await betsCol.updateOne({ apolloBetId: bet.apolloBetId }, { $set: { puppeteerPlaced: true } });
      }
    }
  } catch (err) {
    console.error("Worker error (Lotus automation):", err);
  }
}

export function startAutomationWorker() {
  setInterval(pollAutomation, 5000);
}
