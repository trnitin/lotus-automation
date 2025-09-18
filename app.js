import express from "express";
import loginRoutes from "./routes/login.js";
import betlistRoutes from "./routes/betlist.js";
import { startAutomationWorker } from "./workers/automationWorker.js";

const app = express();
app.use(express.json());

app.use("/login", loginRoutes);
app.use("/betList", betlistRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Lotus app running on http://localhost:${PORT}`);
  startAutomationWorker();
});
