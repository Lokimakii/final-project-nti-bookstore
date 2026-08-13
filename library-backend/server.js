
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const borrowRoutes = require('./routes/borrowRoutes');
const returnRoutes = require('./routes/returnRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

connectDB();

// IMPORTANT: Express auto-generates an ETag for every JSON response by default.
// When the browser sends that ETag back on the next request, Express replies
// with an empty "304 Not Modified" - and Angular's fetch-based HttpClient
// hangs forever trying to read a body that isn't there. This is exactly what
// was causing "Loading..." to never resolve on repeat visits to a page.
// Disabling etag stops these 304s entirely - every request now gets a real
// 200 with a fresh body.
app.disable('etag');

app.use(cors());          // allows the Angular app (different port) to call this API
app.use(express.json());  // lets Express read JSON bodies from req.body

// Belt-and-braces: also tell the browser never to cache API responses,
// so it never even considers sending a conditional request.
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

// Serves uploaded book cover images as static files, e.g.
// GET http://localhost:5000/uploads/books/book-123.jpg
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Every request to /auth/* goes to authRoutes, and so on
app.use('/auth', authRoutes);
app.use('/books', bookRoutes);
app.use('/borrow', borrowRoutes);
app.use('/return', returnRoutes);
app.use('/admin', adminRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Library Management API is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

