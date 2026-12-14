const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      process.env.CLIENT_URL,
    ].filter(Boolean),
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/certificates', require('./routes/certificate.routes'));
app.use('/api/services', require('./routes/service.routes'));

// Optional: serve static files if you have a public/build folder in MyPortfolio
// app.use(express.static(path.join(__dirname, 'public')));

// MongoDB Connection
const dbUri = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!dbUri) {
  console.error('Missing MONGO_URI (or MONGODB_URI) in .env');
} else {
  mongoose.connect(dbUri)
    .then(() => {
      console.log('Successfully connected to MongoDB Portfolio database.');
    })
    .catch((err) => {
      console.error('MongoDB connection error:', err);
    });
}

// Welcome Route
app.get('/', (req, res) => {
  res.json({ message: "Welcome to My Portfolio application." });
});

// API Routes
const contactRoutes = require('./routes/contact.routes');
app.use('/api/contacts', contactRoutes);

const projectRoutes = require('./routes/project.routes');
app.use('/api/projects', projectRoutes);

const qualificationRoutes = require('./routes/qualification.routes');
app.use('/api/qualifications', qualificationRoutes);

const userRoutes = require('./routes/user.routes');
app.use('/api/users', userRoutes);

require('./routes/auth.routes')(app);

module.exports = app;

// Start Server only when run directly (not imported by Vercel serverless entry)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}