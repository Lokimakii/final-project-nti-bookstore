
import { Book } from './book.model';

export interface Borrowing {
  _id: string;
  user: string;
  book: Book; // backend populates this with the full book document
  borrowDate: string;
  returnDate: string | null;
  status: 'borrowed' | 'returned';
}


