
const Borrowing = require('../models/Borrowing');
const Book = require('../models/Book');

// POST /borrow/:bookId
const borrowBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    if (book.availableCopies < 1) {
      return res.status(400).json({ message: 'No available copies right now' });
    }

    // Prevent the same user from borrowing the same book twice without returning it
    const alreadyBorrowed = await Borrowing.findOne({
      user: req.user.id,
      book: book._id,
      status: 'borrowed',
    });
    if (alreadyBorrowed) {
      return res.status(400).json({ message: 'You already have this book borrowed' });
    }

    const borrowing = await Borrowing.create({ user: req.user.id, book: book._id });

    book.availableCopies -= 1;
    await book.save();

    res.status(201).json(borrowing);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /return/:borrowId
const returnBook = async (req, res) => {
  try {
    const borrowing = await Borrowing.findById(req.params.borrowId);
    if (!borrowing) return res.status(404).json({ message: 'Borrowing record not found' });

    if (borrowing.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'This is not your borrowing record' });
    }
    if (borrowing.status === 'returned') {
      return res.status(400).json({ message: 'This book was already returned' });
    }

    borrowing.status = 'returned';
    borrowing.returnDate = new Date();
    await borrowing.save();

    const book = await Book.findById(borrowing.book);
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    res.json(borrowing);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /borrow/my-books
const getMyBooks = async (req, res) => {
  try {
    const borrowings = await Borrowing.find({ user: req.user.id })
      .populate('book') // replaces bookId with the full book document
      .sort({ createdAt: -1 });
    res.json(borrowings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { borrowBook, returnBook, getMyBooks };


