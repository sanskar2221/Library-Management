-- SQLite query examples for the Library Management schema.

-- Inventory with calculated availability.
SELECT b.book_id, b.title, b.author, b.subject, b.total_copies,
       b.total_copies - COUNT(l.loan_id) AS available_copies
FROM books AS b
LEFT JOIN loans AS l ON l.book_id = b.book_id AND l.return_date IS NULL
GROUP BY b.book_id;

-- Current overdue loans with student and book details.
SELECT l.loan_id, b.title, s.full_name, s.student_id, l.issue_date, l.due_date
FROM loans AS l
JOIN books AS b ON b.book_id = l.book_id
JOIN students AS s ON s.student_id = l.student_id
WHERE l.return_date IS NULL AND l.due_date < date('now')
ORDER BY l.due_date;

-- Dashboard KPIs (one row).
SELECT
  (SELECT COALESCE(SUM(total_copies), 0) FROM books) AS total_copies,
  (SELECT COUNT(*) FROM books) AS unique_titles,
  (SELECT COUNT(*) FROM loans WHERE return_date IS NULL) AS currently_issued,
  (SELECT COUNT(*) FROM loans WHERE return_date IS NULL AND due_date < date('now')) AS overdue,
  (SELECT COUNT(*) FROM students WHERE active = 1) AS active_students;

-- Add a loan safely: the application should run this within a transaction,
-- after checking available copies and validating the student is active.
INSERT INTO loans (book_id, student_id, issue_date, due_date)
VALUES (:book_id, :student_id, date('now'), date('now', '+14 days'));

-- Record a return.
UPDATE loans SET return_date = date('now')
WHERE loan_id = :loan_id AND return_date IS NULL;

-- Search for a book by title, author, ISBN, or subject.
SELECT book_id, title, author, isbn, subject
FROM books
WHERE title LIKE '%' || :query || '%'
   OR author LIKE '%' || :query || '%'
   OR isbn LIKE '%' || :query || '%'
   OR subject LIKE '%' || :query || '%'
ORDER BY title;
