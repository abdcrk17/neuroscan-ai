const express = require("express");
require("dotenv").config();

const { MongoClient } = require("mongodb");

const DB_URL = process.env.DB_URL;

const client = new MongoClient(DB_URL);
const medec = client.db("neuro").collection("medec");
const user = client.db("neuro").collection("Users");
const analyses = client.db("neuro").collection("analyses");
const activityLogs = client.db("neuro").collection("activityLogs");
const bans = client.db("neuro").collection("bans");

module.exports = {
  client,
  user,
  medec,
  analyses,
  activityLogs,
  bans,
};
