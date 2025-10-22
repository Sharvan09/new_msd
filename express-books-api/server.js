const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const filePath = path.join(__dirname, "books.json");

// Helper functions
const readBooks = () => {
  try {
    const data = fs.readFileSync(filePath, "utf8");
    return JSON.parse(data || "[]");
  } catch (err) {
    console.error("Error reading file:", err);
    return [];
  }
};

const writeBooks = (books) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error("Error writing file:", err);
  }
};

// GET /books
app.get("/books", (req, res) => {
  res.json(readBooks());
});

// BONUS: GET /books/available
app.get("/books/available", (req, res) => {
  const availableBooks = readBooks().filter((b) => b.available);
  res.json(availableBooks);
});

// POST /books
app.post("/books", (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author) {
    return res.status(400).json({ error: "Title and author are required" });
  }

  const books = readBooks();
  const newBook = {
    id: books.length ? books[books.length - 1].id + 1 : 1,
    title,
    author,
    available: available ?? true,
  };

  books.push(newBook);
  writeBooks(books);
  res.status(201).json(newBook);
});

// PUT /books/:id
app.put("/books/:id", (req, res) => {
  const { id } = req.params;
  const { title, author, available } = req.body;
  const books = readBooks();
  const index = books.findIndex((b) => b.id === parseInt(id));

  if (index === -1) return res.status(404).json({ error: "Book not found" });

  if (title !== undefined) books[index].title = title;
  if (author !== undefined) books[index].author = author;
  if (available !== undefined) books[index].available = available;

  writeBooks(books);
  res.json(books[index]);
});

// DELETE /books/:id
app.delete("/books/:id", (req, res) => {
  const { id } = req.params;
  const books = readBooks();
  const index = books.findIndex((b) => b.id === parseInt(id));

  if (index === -1) return res.status(404).json({ error: "Book not found" });

  const deleted = books.splice(index, 1)[0];
  writeBooks(books);
  res.json(deleted);
});

// Export for Vercel
module.exports = app;

// Run locally
if (require.main === module) {
  const PORT = 3000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
