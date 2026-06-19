const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(bodyParser.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(cors({ origin: FRONTEND_URL, credentials: true }));

module.exports = app;
