require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const userRoutes = require('./routes/user');
const qnaRoutes = require('./routes/qna');
const commentsRoute = require('./routes/comments');
const profileRoutes = require('./routes/profile');
const savedRoutes = require('./routes/saved');
const contestRoutes = require('./routes/contest');
const searchRoutes = require('./routes/search');

// Express app
const app = express();

// Middleware
app.use(express.json()); // JSON body parser

app.use((req, res, next) => {
  console.log(req.path, req.method); // Logging requests
  next();
});

// Routes
app.use('/api/comments', commentsRoute);
app.use('/api/qna', qnaRoutes);
app.use('/api/user', userRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/saved', savedRoutes);
app.use('/api/contest', contestRoutes);
app.use('/api/search', searchRoutes);

// Connect to MongoDB
// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    // Start server
    app.listen(process.env.PORT, () => {
      console.log(`Connected to MongoDB and listening on port ${process.env.PORT}`);
    });
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1); // Exit with failure if unable to connect
  });

