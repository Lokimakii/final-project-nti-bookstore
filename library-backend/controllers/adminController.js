const User = require('../models/User');
const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');

// GET /admin/stats (admin only)
// Everything the dashboard needs, gathered in one call instead of the
// frontend having to hit five different endpoints and stitch it together.
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalBooks,
      totalUsers,
      activeBorrowings,
      totalBorrowingsEver,
      copiesAgg,
      mostBorrowed,
      recentBorrowings,
    ] = await Promise.all([
      Book.countDocuments(),
      User.countDocuments(),
      Borrowing.countDocuments({ status: 'borrowed' }),
      Borrowing.countDocuments(),
      Book.aggregate([
        {
          $group: {
            _id: null,
            totalCopies: { $sum: '$totalCopies' },
            availableCopies: { $sum: '$availableCopies' },
          },
        },
      ]),
      // Top 5 most-borrowed books of all time
      Borrowing.aggregate([
        { $group: { _id: '$book', borrowCount: { $sum: 1 } } },
        { $sort: { borrowCount: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'books',
            localField: '_id',
            foreignField: '_id',
            as: 'book',
          },
        },
        { $unwind: '$book' },
        {
          $project: {
            _id: 0,
            bookId: '$book._id',
            title: '$book.title',
            author: '$book.author',
            coverImage: '$book.coverImage',
            borrowCount: 1,
          },
        },
      ]),
      // 5 most recent borrow activity, newest first
      Borrowing.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'name email')
        .populate('book', 'title author coverImage'),
    ]);

    const totalCopies = copiesAgg[0]?.totalCopies || 0;
    const availableCopies = copiesAgg[0]?.availableCopies || 0;

    res.json({
      totalBooks,
      totalUsers,
      activeBorrowings,
      totalBorrowingsEver,
      totalReturned: totalBorrowingsEver - activeBorrowings,
      totalCopies,
      availableCopies,
      borrowedCopies: totalCopies - availableCopies,
      mostBorrowed,
      recentBorrowings,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getDashboardStats };
