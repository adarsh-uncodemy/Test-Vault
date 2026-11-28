require('dotenv').config();
const express = require('express'), cors = require('cors'), mongoose = require('mongoose');
const app = express();
app.use(cors()); app.use(express.json());
app.get('/api/health', (_, res) => res.json({ ok: true }));
app.use('/api', require('./routes'));
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/testvault')
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('TestVault API ready')))
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
