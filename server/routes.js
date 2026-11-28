const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, Suite, TestCase, Run } = require("./models");

const sign = (u) =>
  jwt.sign({ id: u._id }, process.env.JWT_SECRET || "dev", { expiresIn: "7d" });
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => res.status(400).json({ message: e.message }));

// ---- auth ----
router.post(
  "/auth/register",
  wrap(async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      throw new Error("Enter a name, email and a password of 6+ characters.");
    if (await User.findOne({ email }))
      throw new Error("That email is already registered.");
    const u = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
    });
    res.json({
      token: sign(u),
      user: { id: u._id, name: u.name, email: u.email },
    });
  }),
);
router.post(
  "/auth/login",
  wrap(async (req, res) => {
    const u = await User.findOne({
      email: (req.body.email || "").toLowerCase(),
    });
    if (!u || !(await bcrypt.compare(req.body.password || "", u.password)))
      throw new Error("Email or password is incorrect.");
    res.json({
      token: sign(u),
      user: { id: u._id, name: u.name, email: u.email },
    });
  }),
);

// ---- auth guard ----
router.use((req, res, next) => {
  try {
    req.uid = jwt.verify(
      (req.headers.authorization || "").replace("Bearer ", ""),
      process.env.JWT_SECRET || "dev",
    ).id;
    next();
  } catch {
    res.status(401).json({ message: "Please sign in again." });
  }
});

// ---- suites ----
router.get(
  "/suites",
  wrap(async (req, res) => {
    const suites = await Suite.find({ owner: req.uid })
      .sort("-createdAt")
      .lean();
    const counts = await TestCase.aggregate([
      { $match: { owner: suites[0]?.owner } },
      { $group: { _id: "$suite", n: { $sum: 1 } } },
    ]);
    const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    res.json(suites.map((s) => ({ ...s, caseCount: map[String(s._id)] || 0 })));
  }),
);
router.post(
  "/suites",
  wrap(async (req, res) =>
    res.json(await Suite.create({ ...req.body, owner: req.uid })),
  ),
);
router.put(
  "/suites/:id",
  wrap(async (req, res) =>
    res.json(
      await Suite.findOneAndUpdate(
        { _id: req.params.id, owner: req.uid },
        req.body,
        { new: true },
      ),
    ),
  ),
);
router.delete(
  "/suites/:id",
  wrap(async (req, res) => {
    await TestCase.deleteMany({ suite: req.params.id, owner: req.uid });
    await Suite.deleteOne({ _id: req.params.id, owner: req.uid });
    res.json({ ok: true });
  }),
);

// ---- cases ----
router.get(
  "/cases",
  wrap(async (req, res) =>
    res.json(
      await TestCase.find({
        owner: req.uid,
        ...(req.query.suite ? { suite: req.query.suite } : {}),
      }).sort("-createdAt"),
    ),
  ),
);
router.post(
  "/cases",
  wrap(async (req, res) =>
    res.json(await TestCase.create({ ...req.body, owner: req.uid })),
  ),
);
router.put(
  "/cases/:id",
  wrap(async (req, res) =>
    res.json(
      await TestCase.findOneAndUpdate(
        { _id: req.params.id, owner: req.uid },
        req.body,
        { new: true },
      ),
    ),
  ),
);
router.delete(
  "/cases/:id",
  wrap(async (req, res) => {
    await TestCase.deleteOne({ _id: req.params.id, owner: req.uid });
    res.json({ ok: true });
  }),
);

// ---- runs ----
const finish = (run) => {
  const done =
    run.results.length > 0 && run.results.every((r) => r.result !== "pending");
  run.status = done ? "completed" : "in-progress";
  run.completedAt = done ? new Date() : undefined;
};
router.get(
  "/runs",
  wrap(async (req, res) =>
    res.json(await Run.find({ owner: req.uid }).sort("-createdAt")),
  ),
);
router.get(
  "/runs/:id",
  wrap(async (req, res) =>
    res.json(await Run.findOne({ _id: req.params.id, owner: req.uid })),
  ),
);
router.post(
  "/runs",
  wrap(async (req, res) => {
    const suite = await Suite.findOne({ _id: req.body.suite, owner: req.uid });
    if (!suite) throw new Error("Choose a suite to run.");
    const cases = await TestCase.find({ suite: suite._id, status: "active" });
    if (!cases.length)
      throw new Error("This suite has no active test cases yet.");
    res.json(
      await Run.create({
        owner: req.uid,
        suite: suite._id,
        suiteName: suite.name,
        name: req.body.name || `${suite.name} run`,
        results: cases.map((c) => ({
          testCase: c._id,
          title: c.title,
          priority: c.priority,
          steps: c.steps,
          expected: c.expected,
          automation: c.automation,
        })),
      }),
    );
  }),
);
router.put(
  "/runs/:id/results/:rid",
  wrap(async (req, res) => {
    const run = await Run.findOne({ _id: req.params.id, owner: req.uid });
    const r = run.results.id(req.params.rid);
    Object.assign(r, {
      result: req.body.result,
      note: req.body.note ?? r.note,
      executedAt: new Date(),
    });
    finish(run);
    await run.save();
    res.json(run);
  }),
);
// Automation: executes every pending case that has a URL configured.
router.post(
  "/runs/:id/automate",
  wrap(async (req, res) => {
    const run = await Run.findOne({ _id: req.params.id, owner: req.uid });
    for (const r of run.results.filter(
      (x) => x.result === "pending" && x.automation?.url,
    )) {
      const t0 = Date.now();
      try {
        const resp = await fetch(r.automation.url, {
          method: r.automation.method || "GET",
          signal: AbortSignal.timeout(10000),
        });
        const want = r.automation.expectedStatus || 200;
        r.result = resp.status === want ? "passed" : "failed";
        r.note = `Expected ${want}, received ${resp.status}`;
      } catch (e) {
        r.result = "failed";
        r.note = `Request failed: ${e.message}`;
      }
      r.duration = Date.now() - t0;
      r.executedAt = new Date();
    }
    finish(run);
    await run.save();
    res.json(run);
  }),
);
router.delete(
  "/runs/:id",
  wrap(async (req, res) => {
    await Run.deleteOne({ _id: req.params.id, owner: req.uid });
    res.json({ ok: true });
  }),
);

// ---- stats ----
const tally = (results) => {
  const t = { passed: 0, failed: 0, blocked: 0, pending: 0 };
  results.forEach((r) => t[r.result]++);
  const executed = t.passed + t.failed + t.blocked;
  return {
    ...t,
    total: results.length,
    rate: executed ? Math.round((t.passed / executed) * 100) : 0,
  };
};
router.get(
  "/stats",
  wrap(async (req, res) => {
    const [suites, cases, runs] = await Promise.all([
      Suite.countDocuments({ owner: req.uid }),
      TestCase.countDocuments({ owner: req.uid }),
      Run.find({ owner: req.uid }).sort("createdAt"),
    ]);
    const all = tally(runs.flatMap((r) => r.results));
    const trend = runs
      .slice(-12)
      .map((r) => ({
        name: r.name,
        date: r.createdAt.toISOString().slice(5, 10),
        ...tally(r.results),
      }));
    const bySuite = {};
    runs.forEach((r) =>
      r.results.forEach((x) => {
        (bySuite[r.suiteName] ||= []).push(x);
      }),
    );
    res.json({
      suites,
      cases,
      runs: runs.length,
      overall: all,
      trend,
      suiteRates: Object.entries(bySuite).map(([name, rs]) => ({
        name,
        ...tally(rs),
      })),
      recent: runs.slice(-5).reverse(),
    });
  }),
);

module.exports = router;
