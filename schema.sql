-- Page & Pine School Library: relational schema for SQLite
-- The browser demo does not connect to this database. See README.md.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS books (
  book_id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  isbn TEXT UNIQUE,
  subject TEXT NOT NULL,
  total_copies INTEGER NOT NULL CHECK (total_copies >= 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  student_id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  class_section TEXT NOT NULL,
  email TEXT UNIQUE,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS loans (
  loan_id INTEGER PRIMARY KEY,
  book_id INTEGER NOT NULL REFERENCES books(book_id),
  student_id TEXT NOT NULL REFERENCES students(student_id),
  issue_date TEXT NOT NULL,
  due_date TEXT NOT NULL,
  return_date TEXT,
  CHECK (due_date >= issue_date),
  CHECK (return_date IS NULL OR return_date >= issue_date)
);

CREATE INDEX IF NOT EXISTS idx_loans_book_active ON loans(book_id, return_date);
CREATE INDEX IF NOT EXISTS idx_loans_student_active ON loans(student_id, return_date);
CREATE INDEX IF NOT EXISTS idx_loans_due_active ON loans(due_date) WHERE return_date IS NULL;
