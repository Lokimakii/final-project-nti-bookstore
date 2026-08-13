export interface MostBorrowedBook {
  bookId: string;
  title: string;
  author: string;
  coverImage?: string;
  borrowCount: number;
}

export interface RecentBorrowing {
  _id: string;
  user: { name: string; email: string };
  book: { title: string; author: string; coverImage?: string };
  borrowDate: string;
  returnDate: string | null;
  status: 'borrowed' | 'returned';
}

export interface DashboardStats {
  totalBooks: number;
  totalUsers: number;
  activeBorrowings: number;
  totalBorrowingsEver: number;
  totalReturned: number;
  totalCopies: number;
  availableCopies: number;
  borrowedCopies: number;
  mostBorrowed: MostBorrowedBook[];
  recentBorrowings: RecentBorrowing[];
}
