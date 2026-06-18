require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const authRoutes = require('./routes/auth');
const clusterRoutes = require('./routes/clusters');
const submissionRoutes = require('./routes/submissions');
const dashboardRoutes = require('./routes/dashboard'); // ✅ Added

const app = express();

// ✅ Security & Logging Middleware
app.use(helmet());            // Secure HTTP headers
app.use(morgan("dev"));       // Request logging

// ✅ Rate Limiting (100 requests per 15 minutes per IP)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use(limiter);

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// ✅ MongoDB Connection
const MONGO = process.env.MONGO_URI;
mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Mongo connected'))
  .catch(err => console.error('Mongo connect error', err));

// ✅ Health Check Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Cluster Ordering API is running",
    timestamp: new Date()
  });
});

// ✅ Routes
app.use('/api/auth', authRoutes);
app.use('/api/clusters', clusterRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/dashboard', dashboardRoutes); // ✅ Added

// ✅ Server Start
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
