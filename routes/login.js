import express from "express";
import { setLotusBookLogin } from "../controller/lotusLogin.js"

const router = express.Router();

router.get("/lotus/login", setLotusBookLogin);

export default router;
