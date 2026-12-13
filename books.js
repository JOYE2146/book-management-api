
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'books.json');

let books = [];
let nextId = 1;

const allowedFields = ['title', 'author', 'genre'];

export async function loadBooks() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    const loadedBooks = JSON.parse(data);

    if (!Array.isArray(loadedBooks)) {
      throw new Error('books.json must contain an array of books');
    }

    const ids = new Set();

    for (const book of loadedBooks) {
      if (book === null || typeof book !== 'object' || Array.isArray(book)) {
        throw new Error('Each book must be a valid object');
      }

      if (!Number.isSafeInteger(book.id) || book.id < 1) {
        throw new Error('Each book must have a positive integer ID');
      }

      if (ids.has(book.id)) {
        throw new Error(`Duplicate book ID: ${book.id}`);
      }

      ids.add(book.id);

      for (const field of allowedFields) {
        if (typeof book[field] !== 'string' || book[field].trim() === '') {
          throw new Error(`Book ID ${book.id} must have a non-empty ${field}`);
        }

        book[field] = book[field].trim();
      }

      const fields = Object.keys(book);

      if (fields.some(field => !['id', ...allowedFields].includes(field))) {
        throw new Error(`Book ID ${book.id} contains unsupported fields`);
      }
    }

    books = loadedBooks;

    const highestId = books.reduce(
      (max, book) => Math.max(max, book.id),
      0
    );

    nextId = highestId + 1;

    if (!Number.isSafeInteger(nextId)) {
      throw new Error('Cannot generate another safe book ID');
    }

    console.log(`Loaded ${books.length} books successfully`);
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error(`Startup error: books.json not found at ${DATA_FILE}`);
    } else if (error instanceof SyntaxError) {
      console.error('Startup error: books.json contains invalid JSON');
    } else {
      console.error(`Startup error: ${error.message}`);
    }

    throw error;
  }
}

export function getAllBooks(filters = {}) {
  let result = [...books];

  if (filters.genre !== undefined) {
    const genre = filters.genre.toLowerCase();

    result = result.filter(
      book => book.genre.toLowerCase() === genre
    );
  }

  if (filters.author !== undefined) {
    const author = filters.author.toLowerCase();

    result = result.filter(
      book => book.author.toLowerCase().includes(author)
    );
  }

  return result;
}

export function getBookById(id) {
  return books.find(book => book.id === id) ?? null;
}

export function createBook(bookData) {
  const newBook = {
    id: nextId++,
    title: bookData.title.trim(),
    author: bookData.author.trim(),
    genre: bookData.genre.trim()
  };

  books.push(newBook);

  return newBook;
}

export function replaceBook(id, bookData) {
  const index = books.findIndex(book => book.id === id);

  if (index === -1) {
    return null;
  }

  const updatedBook = {
    id,
    title: bookData.title.trim(),
    author: bookData.author.trim(),
    genre: bookData.genre.trim()
  };

  books[index] = updatedBook;

  return updatedBook;
}

export function updateBook(id, updates) {
  const index = books.findIndex(book => book.id === id);

  if (index === -1) {
    return null;
  }

  const updatedBook = { ...books[index] };

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      updatedBook[field] = updates[field].trim();
    }
  }

  books[index] = updatedBook;

  return updatedBook;
}

export function deleteBook(id) {
  const index = books.findIndex(book => book.id === id);

  if (index === -1) {
    return false;
  }

  books.splice(index, 1);

  return true;
}

export function validateBook(bookData, isPartial = false) {
  const errors = [];

  if (
    bookData === null ||
    typeof bookData !== 'object' ||
    Array.isArray(bookData)
  ) {
    return ['Request body must be a JSON object'];
  }

  const providedFields = Object.keys(bookData);

  const unsupportedFields = providedFields.filter(
    field => !allowedFields.includes(field)
  );

  if (unsupportedFields.length > 0) {
    errors.push(`Unsupported fields: ${unsupportedFields.join(', ')}`);
  }

  if (
    isPartial &&
    !allowedFields.some(field => providedFields.includes(field))
  ) {
    errors.push('PATCH requires at least one field: title, author, or genre');
  }

  for (const field of allowedFields) {
    const value = bookData[field];

    if (!isPartial && value === undefined) {
      errors.push(`${field} is required`);
      continue;
    }
    if (isPartial && value === undefined) {
      continue;
    }
    if (typeof value !== 'string' || value.trim() === '') {
      errors.push(`${field} must be a non-empty string`);
    }
  }

  return errors;
}
