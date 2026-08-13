export type BookCategory =
  | 'Programming' | 'Business' | 'Self-Development' | 'Psychology' | 'Fantasy';

export const BOOK_CATEGORIES: BookCategory[] = [
  'Programming', 'Business', 'Self-Development', 'Psychology', 'Fantasy',
];

export const CATEGORY_ICONS: Record<BookCategory, string> = {
  'Programming': '💻',
  'Business': '📈',
  'Self-Development': '🌱',
  'Psychology': '🧠',
  'Fantasy': '🐉',
};

export interface Book {
  _id: string;
  title: string;
  author: string;
  description: string;
  category: BookCategory;
  totalCopies: number;
  availableCopies: number;
  coverImage?: string;
  createdAt?: string;
}

export interface PaginatedBooks {
  books: Book[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}