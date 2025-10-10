import express from "express";

import { uploadFile } from "./upload.controller";
import upload from "../middlewares/fileUploadNormal";

const uploadRouter = express.Router();

uploadRouter.post("/", upload.single("file"), uploadFile);

export default uploadRouter;
