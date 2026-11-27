const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (!isValid(username)) {
    return res.status(400).json({ message: "Invalid username" });
  }
  if (users.some((user) => user.username === username)) {
    return res.status(409).json({ message: "User already exists!" });
  }
  users.push({ username, password });
  return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// Get the list of all books
public_users.get("/", (req, res) => {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details by ISBN
public_users.get("/isbn/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  return res.status(200).send(JSON.stringify(book, null, 4));
});

// Get book details by author
public_users.get("/author/:author", (req, res) => {
  const author = req.params.author.toLowerCase();
  const result = Object.keys(books)
    .filter((isbn) => books[isbn].author.toLowerCase() === author)
    .map((isbn) => ({ isbn, ...books[isbn] }));
  if (result.length === 0) return res.status(404).json({ message: "No books found for this author" });
  return res.status(200).send(JSON.stringify({ booksbyauthor: result }, null, 4));
});

// Get book details by title
public_users.get("/title/:title", (req, res) => {
  const title = req.params.title.toLowerCase();
  const result = Object.keys(books)
    .filter((isbn) => books[isbn].title.toLowerCase() === title)
    .map((isbn) => ({ isbn, ...books[isbn] }));
  if (result.length === 0) return res.status(404).json({ message: "No books found with this title" });
  return res.status(200).send(JSON.stringify({ booksbytitle: result }, null, 4));
});

// Get book reviews
public_users.get("/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  return res.status(200).send(JSON.stringify(book.reviews, null, 4));
});

/* ------------------------------------------------------------------
   Axios versions (async/await): get all books, or search by ISBN,
   author and title by calling the endpoints above.
------------------------------------------------------------------- */
const getAllBooks = async () => {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
};

const getBookByISBN = async (isbn) => {
  const response = await axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`);
  return response.data;
};

const getBooksByAuthor = async (author) => {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
};

const getBooksByTitle = async (title) => {
  const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
  return response.data;
};

// Routes that use the Axios functions
public_users.get("/axios/books", async (req, res) => {
  try { return res.status(200).json(await getAllBooks()); }
  catch (err) { return res.status(500).json({ message: "Error retrieving books", error: err.message }); }
});

public_users.get("/axios/isbn/:isbn", async (req, res) => {
  try { return res.status(200).json(await getBookByISBN(req.params.isbn)); }
  catch (err) { return res.status(404).json({ message: "Book not found" }); }
});

public_users.get("/axios/author/:author", async (req, res) => {
  try { return res.status(200).json(await getBooksByAuthor(req.params.author)); }
  catch (err) { return res.status(404).json({ message: "No books found for this author" }); }
});

public_users.get("/axios/title/:title", async (req, res) => {
  try { return res.status(200).json(await getBooksByTitle(req.params.title)); }
  catch (err) { return res.status(404).json({ message: "No books found with this title" }); }
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
