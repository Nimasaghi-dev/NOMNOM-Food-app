import express from "express";
import { getItem } from "../controllers/menu.js";
import asyncHandler from "../util/asyncHandler.js";

const menuRouter = express.Router();

const menuOf = (category) =>
  asyncHandler((req, res) => getItem(req, res, category));

menuRouter.get("/", menuOf());
menuRouter.get("/starters", menuOf("starter"));
menuRouter.get("/pizzas", menuOf("main_dish"));
menuRouter.get("/desserts", menuOf("desserts"));
menuRouter.get("/drinks", menuOf("drinks"));

export default menuRouter;
