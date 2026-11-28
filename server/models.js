const mongoose = require("mongoose");
const { Schema, model } = mongoose;
const ref = (m) => ({ type: Schema.Types.ObjectId, ref: m });

const User = model(
  "User",
  new Schema(
    {
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true, lowercase: true },
      password: { type: String, required: true },
    },
    { timestamps: true },
  ),
);

const Suite = model(
  "Suite",
  new Schema(
    {
      owner: ref("User"),
      name: { type: String, required: true },
      description: String,
      tags: [String],
    },
    { timestamps: true },
  ),
);

const TestCase = model(
  "TestCase",
  new Schema(
    {
      owner: ref("User"),
      suite: ref("Suite"),
      title: { type: String, required: true },
      steps: String,
      expected: String,
      priority: {
        type: String,
        enum: ["low", "medium", "high", "critical"],
        default: "medium",
      },
      status: { type: String, enum: ["active", "draft"], default: "active" },
      automation: {
        url: String,
        method: { type: String, default: "GET" },
        expectedStatus: { type: Number, default: 200 },
      },
    },
    { timestamps: true },
  ),
);

const Result = new Schema({
  testCase: ref("TestCase"),
  title: String,
  priority: String,
  steps: String,
  expected: String,
  automation: Object,
  result: {
    type: String,
    enum: ["pending", "passed", "failed", "blocked"],
    default: "pending",
  },
  note: String,
  duration: Number,
  executedAt: Date,
});

const Run = model(
  "Run",
  new Schema(
    {
      owner: ref("User"),
      suite: ref("Suite"),
      suiteName: String,
      name: String,
      status: {
        type: String,
        enum: ["in-progress", "completed"],
        default: "in-progress",
      },
      results: [Result],
      completedAt: Date,
    },
    { timestamps: true },
  ),
);

module.exports = { User, Suite, TestCase, Run };
