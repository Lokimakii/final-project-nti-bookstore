
const express = require('express');
const router = express.Router();
const { returnBook } = require('../controllers/borrowController');
const { protect } = require('../middleware/auth');

router.post('/:borrowId', protect, returnBook);

module.exports = router;


