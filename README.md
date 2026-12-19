# Library Management

A small, interview-friendly library management project for a school setting. It includes a browser app for catalog management, student records, issuing and returning books, overdue tracking, search and filtering, and dashboard KPIs.

## Run the app

1. Download or open this project folder.
2. Open `index.html` in a modern browser.
3. Explore the starter library records, add books and students, issue books, and record returns.

No build step or server is needed. The app starts with six books, six students, and six circulation records. It saves changes in the browser's `localStorage` under `pageAndPineLibrary.v2`. Changes remain in that browser on that device.

## Storage and SQL scope

The interface is frontend-only. **It does not connect to, or write to, a SQL database.** Browser `localStorage` keeps entered records in the current browser without a backend. `schema.sql` defines a separate SQLite-ready relational design; `sample_queries.sql` contains example queries for inventory availability, overdue loans, KPIs, issuing, returns, and search. Those SQL files are reference material and are not executed by the web app.

## Features

- Dashboard totals for physical copies, unique titles, active loans, overdue books, and registered students.
- Book catalog with title, author, ISBN, subject, copy count, live availability, search, and availability filtering.
- Student directory with class, contact information, search, and current books-out count.
- Issue workflow that validates availability and due dates; a 14-day loan is prefilled.
- Return workflow that records the return date and updates availability immediately.
- Overdue list and overdue/current/returned loan filters.
- Starter book, student, and circulation records, plus a responsive layout for laptop and mobile screens.

## Data model

The SQL model has three core entities:

- `books`: one row per title, including total physical copies.
- `students`: one row per library member.
- `loans`: one row per issue event, linked to a book and student. A `NULL` return date means the book is still out.

Available copies are calculated as total copies minus active loans. This keeps the catalog compact while preserving an auditable loan history.

## Interview explanation

> “I built a school library workflow with a book catalog, student directory, and circulation status tracking. The browser app stores records in localStorage, so it runs without a backend. I also designed a SQLite schema with foreign keys, checks, and indexes, and wrote example SQL for calculating availability, finding overdue items, and updating a return. If I extended it, I would connect the UI to a small API and enforce issue transactions in the database so concurrent users cannot check out the same last copy.”

### Good points to discuss

- Why a loan is a separate record instead of a “borrowed by” field on a book: it preserves history and supports multiple copies.
- Why availability is derived: the count follows from total copies and open loans, avoiding a second counter that could drift.
- What changes for production: authentication and roles, API validation, database transactions for issuing, backups, and server-side audit records.
- Current limitation: `localStorage` is per browser and is not shared, secure, or suitable for multi-user production use.

## Files

- `index.html` — app layout and dialog forms.
- `styles.css` — responsive visual design.
- `app.js` — local persistence, workflows, validation, and rendering.
- `schema.sql` — SQLite table definitions and indexes.
- `sample_queries.sql` — example SQL for common library tasks.
