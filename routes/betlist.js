import express from "express";
import fs from "fs/promises";
import {fetcher} from "../helper/fetcher.js";
import { connect } from "../db/mongo.js";
import { lotusBetlist } from "../controller/lotusBetlist.js";

const router = express.Router();

// router.get("/betlist", async (req, res) => {
//   try {
//     const creds = JSON.parse(await fs.readFile("auth.json", "utf8"));
//     const apiUrl = `https://admin.lotusbook247.com/api/agency/${creds.name}/report/order-list-json?type=matched&sportId=4&marketType=MATCH_ODDS&providerId=-1&providerType=EXCHANGE&page=1&token=${creds.authorization}`;

//     const data = await fetcher(apiUrl, "GET");
//     const latestBets = data?.response?.result?.pageRows || [];

//     const db = await connect();
//     const betsCol = db.collection("bets");

//     for (const bet of latestBets) {
//       await betsCol.updateOne({ apolloBetId: bet.apolloBetId }, { $set: bet }, { upsert: true });
//     }

//     const allBets = await betsCol.find({}).toArray();
//     res.status(200).send(allBets);
//   } catch (err) {
//     console.error("❌ Betlist fetch error:", err);
//     res.status(500).send({ error: err.message });
//   }
// });

router.get("/betlist",lotusBetlist)

export default router;
