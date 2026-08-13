const fs = require('fs');
const path = require('path');
const Book = require('../models/Book');

const deleteImageFile = (coverImage) => {
  if (!coverImage) return;
  const filePath = path.join(__dirname, '..', coverImage);
  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Could not delete old cover image:', err.message);
    }
  });
};

const getBooks = async (req, res) => {
  try {
    const { search, category } = req.query;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 8, 1);
    const skip = (page - 1) * limit;

    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) {
      filter.category = category;
    }

    const [books, total] = await Promise.all([
      Book.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Book.countDocuments(filter),
    ]);

    res.json({
      books,
      total,
      page,
      limit,
      pages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getCategoryStats = async (req, res) => {
  try {
    const counts = await Book.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const allCategories = ['Programming', 'Business', 'Self-Development', 'Psychology', 'Fantasy'];
    const statsMap = {};
    allCategories.forEach((c) => { statsMap[c] = 0; });
    counts.forEach((c) => {
      if (c._id) statsMap[c._id] = c.count;
    });

    res.json(statsMap);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createBook = async (req, res) => {
  try {
    const { title, author, description, category, totalCopies } = req.body;
    if (!title || !author) {
      return res.status(400).json({ message: 'Title and author are required' });
    }

    const book = await Book.create({
      title,
      author,
      description,
      category: category || 'Programming',
      totalCopies: totalCopies || 1,
      availableCopies: totalCopies || 1,
      coverImage: req.file ? `/uploads/books/${req.file.filename}` : '',
    });

    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateBook = async (req, res) => {
  try {
    const existing = await Book.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Book not found' });

    const updates = { ...req.body };

    if (req.file) {
      deleteImageFile(existing.coverImage);
      updates.coverImage = `/uploads/books/${req.file.filename}`;
    }

    const book = await Book.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    deleteImageFile(book.coverImage);
    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getBooks, getBookById, createBook, updateBook, deleteBook, getCategoryStats };