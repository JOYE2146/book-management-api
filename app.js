
import express from 'express';
import {
  getAllBooks,
  getBookById,
  createBook,
  replaceBook,
  updateBook,
  deleteBook,
  validateBook
} from './books.js';

const app = express();

app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

function validateId(idString) {
  if (!/^[1-9]\d*$/.test(idString)) {
    return null;
  }

  const id = Number(idString);

  if (!Number.isSafeInteger(id)) {
    return null;
  }

  return id;
}

function sendValidationError(res, errors) {
  return res.status(400).json({
    error: 'Validation failed',
    details: errors
  });
}

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok'
  });
});

app.get('/books', (req, res) => {
  const { genre, author } = req.query;

  if (
    genre !== undefined &&
    (typeof genre !== 'string' || genre.trim() === '')
  ) {
    return res.status(400).json({
      error: 'Invalid query parameter',
      message: 'Genre filter must be a non-empty string'
    });
  }

  if (
    author !== undefined &&
    (typeof author !== 'string' || author.trim() === '')
  ) {
    return res.status(400).json({
      error: 'Invalid query parameter',
      message: 'Author filter must be a non-empty string'
    });
  }

  const filters = {
    genre: genre?.trim(),
    author: author?.trim()
  };

  const books = getAllBooks(filters);

  res.status(200).json(books);
});

app.get('/books/:id', (req, res) => {
  const id = validateId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: 'Invalid ID',
      message: 'Book ID must be a positive integer'
    });
  }

  const book = getBookById(id);

  if (!book) {
    return res.status(404).json({
      error: 'Book not found'
    });
  }

  res.status(200).json(book);
});

app.post('/books', (req, res) => {
  const errors = validateBook(req.body);

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  const newBook = createBook(req.body);

  res.location(`/books/${newBook.id}`);
  res.status(201).json(newBook);
});

app.put('/books/:id', (req, res) => {
  const id = validateId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: 'Invalid ID',
      message: 'Book ID must be a positive integer'
    });
  }

  const errors = validateBook(req.body);

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  const updatedBook = replaceBook(id, req.body);

  if (!updatedBook) {
    return res.status(404).json({
      error: 'Book not found'
    });
  }

  res.status(200).json(updatedBook);
});

app.patch('/books/:id', (req, res) => {
  const id = validateId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: 'Invalid ID',
      message: 'Book ID must be a positive integer'
    });
  }

  const errors = validateBook(req.body, true);

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  const updatedBook = updateBook(id, req.body);

  if (!updatedBook) {
    return res.status(404).json({
      error: 'Book not found'
    });
  }

  res.status(200).json(updatedBook);
});

app.delete('/books/:id', (req, res) => {
  const id = validateId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      error: 'Invalid ID',
      message: 'Book ID must be a positive integer'
    });
  }

  const deleted = deleteBook(id);

  if (!deleted) {
    return res.status(404).json({
      error: 'Book not found'
    });
  }

  res.status(204).send();
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: 'The requested route does not exist'
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (
    err instanceof SyntaxError &&
    err.status === 400 &&
    'body' in err
  ) {
    return res.status(400).json({
      error: 'Malformed JSON',
      message: 'Request body contains invalid JSON'
    });
  }

  console.error('Unexpected error:', err);

  res.status(500).json({
    error: 'Internal server error'
  });
});

export default app;
