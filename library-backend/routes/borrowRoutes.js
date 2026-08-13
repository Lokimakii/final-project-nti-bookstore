
const express = require('express');
const router = express.Router();
const { borrowBook, returnBook, getMyBooks } = require('../controllers/borrowController');
const { protect } = require('../middleware/auth');

// All of these require login, so protect() runs first every time
router.post('/:bookId', protect, borrowBook);
router.get('/my-books', protect, getMyBooks);

module.exports = router;


