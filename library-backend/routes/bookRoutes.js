const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getCategoryStats,
} = require('../controllers/bookController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public: anyone can browse/search books (paginated)
router.get('/', getBooks);

// IMPORTANT: this must come BEFORE '/:id', otherwise Express treats
// "categories" as a book id and this route never gets hit.
router.get('/categories/stats', getCategoryStats);

router.get('/:id', getBookById);

// Admin only
router.post('/', protect, adminOnly, upload.single('image'), createBook);
router.put('/:id', protect, adminOnly, upload.single('image'), updateBook);
router.delete('/:id', protect, adminOnly, deleteBook);

module.exports = router;