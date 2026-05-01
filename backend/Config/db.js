const express = require("express");
require("dotenv").config();

const { MongoClient } = require("mongodb");

const DB_URL = process.env.DB_URL;

const client = new MongoClient(DB_URL);
const medec = client.db("neuro").collection("medec");
const user = client.db("neuro").collection("Users");

module.exports = {
  user,
  medec,
};
