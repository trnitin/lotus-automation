import fs from "fs/promises";
import {fetcher} from "../helper/fetcher.js"; // your existing fetch helper

export let authorization = "";

export const setLotusBookLogin = async (req, res) => {
  const body = { username: "ne666", password: "Abcd5555" };

  try {
    const resp = await fetcher("https://admin.lotusbook247.com/api/auth/login", "POST", body);
    const userData = {
      name: resp.response.result.user.name,
      authorization: resp.header
    };
    authorization = resp.header;

    await fs.writeFile("auth.json", JSON.stringify(userData, null, 2));
    console.log("✅ Lotus auth saved");
    res.status(200).send({ message: resp.response, header: resp.header });
  } catch (err) {
    console.error("❌ Lotus login error:", err);
    res.status(500).send({ error: err.message });
  }
};
