require("dotenv").config();
const mongoose = require("mongoose"),
  bcrypt = require("bcryptjs");
const { User, Suite, TestCase, Run } = require("./models");
(async () => {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/testvault",
  );
  await Promise.all([User, Suite, TestCase, Run].map((m) => m.deleteMany({})));
  const u = await User.create({
    name: "Demo QA",
    email: "demo@testvault.dev",
    password: await bcrypt.hash("demo1234", 10),
  });
  const defs = {
    "Login & Access": [
      "Valid login",
      "Wrong password shows error",
      "Locked account message",
      "Logout clears session",
      "Password reset email",
    ],
    Checkout: [
      "Add item to cart",
      "Apply coupon",
      "Pay with card",
      "Payment declined flow",
      "Order confirmation email",
      "Guest checkout",
    ],
    "Public API": ["GET /health returns 200", "Unknown route returns 404"],
  };
  const urls = {
    "GET /health returns 200": ["https://example.com", 200],
    "Unknown route returns 404": ["https://example.com/missing-page", 404],
  };
  const pr = ["low", "medium", "high", "critical"];
  for (const [name, titles] of Object.entries(defs)) {
    const s = await Suite.create({
      owner: u._id,
      name,
      description: `${name} regression checks`,
      tags: ["regression"],
    });
    const cases = await TestCase.insertMany(
      titles.map((t, i) => ({
        owner: u._id,
        suite: s._id,
        title: t,
        priority: pr[i % 4],
        steps: "1. Open the page\n2. Perform the action",
        expected: "The system behaves as specified.",
        automation: urls[t]
          ? { url: urls[t][0], method: "GET", expectedStatus: urls[t][1] }
          : undefined,
      })),
    );
    for (let d = 9; d >= 0; d--) {
      const when = new Date(Date.now() - d * 86400000 * 1.3);
      await Run.create({
        owner: u._id,
        suite: s._id,
        suiteName: name,
        name: `${name} – build ${100 - d}`,
        status: "completed",
        createdAt: when,
        completedAt: when,
        results: cases.map((c) => ({
          testCase: c._id,
          title: c.title,
          priority: c.priority,
          result:
            Math.random() < 0.08
              ? "blocked"
              : Math.random() < 0.18 - (9 - d) * 0.01
                ? "failed"
                : "passed",
          executedAt: when,
          duration: Math.round(Math.random() * 900),
        })),
      });
    }
  }
  console.log("Seeded. Login: demo@testvault.dev / demo1234");
  process.exit(0);
})();
