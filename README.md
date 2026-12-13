# Book Management API

## About the Project

The Book Management API is a RESTful web service designed for managing a library's book collection. It provides a complete set of endpoints to perform CRUD (Create, Read, Update, Delete) operations on books, allowing librarians and applications to maintain an organized digital catalog. The API supports filtering books by various criteria such as author, genre, and publication year, making it easy to search and manage the collection efficiently.

This project demonstrates fundamental concepts of building server-side applications with Node.js and Express, including asynchronous file operations, environment configuration, middleware, and RESTful API design.

## Features

- **List all books** - Retrieve the entire book collection
- **Find specific books** - Get a book by its unique ID
- **Filter books** - Search by author, genre, or publication year
- **Create new books** - Add books to the collection
- **Replace books** - Completely update a book's information (PUT)
- **Edit books** - Partially update specific book fields (PATCH)
- **Delete books** - Remove books from the collection
- **Validation** - Clear error messages for invalid data
- **Error handling** - Proper HTTP status codes for missing books (404) and validation errors (400)

## Technologies Used

- **JavaScript** - Modern ES6+ syntax with ES modules
- **Node.js** - Version 22.9 or later (server-side JavaScript runtime)
- **Express** - Fast, unopinionated web framework for Node.js
- **fs (File System)** - Node.js built-in module for file operations
- **path** - Node.js built-in module for file path handling
- **dotenv** - Environment variable management

## How to Run

### Prerequisites

- **Node.js 22.9 or later** - Download from [nodejs.org](https://nodejs.org/)

### Installation Steps

1. **Install Node.js**  
   Download and install Node.js version 22.9 or later from the official website.

2. **Install dependencies**  
   Run the following command in the project directory:
   ```bash
   npm ci
   ```

3. **Configure environment variables**  
   Copy the `.env.example` file to create your own `.env` file:
   ```bash
   cp .env.example .env
   ```
   
   Edit the `.env` file to set your preferred port (default is 3000):
   ```
   PORT=3000
   ```

4. **Start the server**  
   ```bash
   npm start
   ```

5. **Verify the server is running**  
   Open your browser and navigate to:
   ```
   http://localhost:3000/health
   ```
   Or use the port you configured in your `.env` file.

   You should see a response like:
   ```json
   {
     "status": "ok",
     "message": "Book Management API is running",
     "timestamp": "2024-01-15T10:30:00.000Z"
   }
   ```

## API Routes

| Method | Path | Purpose | Request Body | Success Status |
|--------|------|---------|--------------|----------------|
| `GET` | `/health` | Health check endpoint | None | `200 OK` |
| `GET` | `/books` | Get all books (supports filtering via query parameters) | None | `200 OK` |
| `GET` | `/books/:id` | Get a specific book by ID | None | `200 OK` |
| `POST` | `/books` | Create a new book | `{ title, author, year, genre }` | `201 Created` |
| `PUT` | `/books/:id` | Replace an entire book | `{ title, author, year, genre }` | `200 OK` |
| `PATCH` | `/books/:id` | Update specific fields of a book | `{ title?, author?, year?, genre? }` | `200 OK` |
| `DELETE` | `/books/:id` | Delete a book | None | `204 No Content` |

### Query Parameters for GET /books

- `author` - Filter by author name (case-insensitive, partial match)
- `genre` - Filter by genre (case-insensitive, partial match)
- `year` - Filter by publication year (exact match)

Example: `GET /books?author=Orwell&genre=Dystopian`

## Example Requests and Responses

### POST - Create a New Book

**Request:**
```http
POST /books HTTP/1.1
Content-Type: application/json

{
  "title": "The Hobbit",
  "author": "J.R.R. Tolkien",
  "year": 1937,
  "genre": "Fantasy"
}
```

**Response (201 Created):**
```json
{
  "id": 6,
  "title": "The Hobbit",
  "author": "J.R.R. Tolkien",
  "year": 1937,
  "genre": "Fantasy"
}
```

### PUT - Replace a Book Entirely

**Request:**
```http
PUT /books/2 HTTP/1.1
Content-Type: application/json

{
  "title": "Animal Farm",
  "author": "George Orwell",
  "year": 1945,
  "genre": "Political Satire"
}
```

**Response (200 OK):**
```json
{
  "id": 2,
  "title": "Animal Farm",
  "author": "George Orwell",
  "year": 1945,
  "genre": "Political Satire"
}
```

### PATCH - Partially Update a Book

**Request:**
```http
PATCH /books/3 HTTP/1.1
Content-Type: application/json

{
  "year": 1926
}
```

**Response (200 OK):**
```json
{
  "id": 3,
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "year": 1926,
  "genre": "Fiction"
}
```

### DELETE - Remove a Book

**Request:**
```http
DELETE /books/5 HTTP/1.1
```

**Response (204 No Content):**
```
(empty body)
```

### 400 Error - Validation Failure

**Request:**
```http
POST /books HTTP/1.1
Content-Type: application/json

{
  "title": "",
  "author": "John Doe",
  "year": -50
}
```

**Response (400 Bad Request):**
```json
{
  "error": "Validation failed",
  "message": "The request body contains invalid data",
  "details": [
    "Title is required and must be a non-empty string",
    "Year is required and must be a positive number"
  ]
}
```

### 404 Error - Book Not Found

**Request:**
```http
GET /books/999 HTTP/1.1
```

**Response (404 Not Found):**
```json
{
  "error": "Book not found",
  "message": "No book exists with ID 999"
}
```

## Week 3 Concepts Demonstrated

### 1. Node.js vs Browser JavaScript
Node.js provides a server-side JavaScript runtime environment, allowing JavaScript to run outside the browser. Unlike browser JavaScript, Node.js has access to the file system, network capabilities, and operating system features.

**Demonstrated in:** All files use Node.js-specific modules like `fs`, `path`, and the ability to run a server.

### 2. Asynchronous File I/O
Node.js uses non-blocking, asynchronous operations for file reading and writing, allowing the server to handle other requests while waiting for I/O operations to complete.

**Demonstrated in:** `books.js` - The `loadBooks()` function uses `fs.readFile()` with promises (`fs/promises`) to asynchronously load book data from `books.json`.

```javascript
const data = await fs.readFile(DATA_FILE, 'utf-8');
```

### 3. ES Modules (import/export)
Modern JavaScript module system using `import` and `export` statements instead of CommonJS `require()`. Enabled by setting `"type": "module"` in `package.json`.

**Demonstrated in:** 
- `app.js` - Imports functions from `books.js`
- `server.js` - Imports app from `app.js` and configuration from `config.js`
- `books.js` - Exports multiple functions using named exports

### 4. Environment Variables (process.env)
Configuration values stored outside the code, allowing different settings for development, testing, and production environments.

**Demonstrated in:** `config.js` - Uses `process.env.PORT` to read the PORT environment variable, with a fallback to 3000.

```javascript
export const PORT = process.env.PORT || 3000;
```

### 5. npm Scripts
Custom commands defined in `package.json` that simplify running and managing the application.

**Demonstrated in:** `package.json` - Defines `npm start` to run the server and `npm run dev` for development mode with auto-restart.

```json
"scripts": {
  "start": "node server.js",
  "dev": "node --watch server.js"
}
```

### 6. Node.js Built-in Modules
Node provides powerful built-in modules that don't require installation.

**Demonstrated in:** 
- `books.js` - Uses `fs/promises` for file operations and `path` for file path handling
- `config.js` - Imports dotenv to load environment variables

### 7. Express Middleware
Functions that have access to the request and response objects and can modify them, end the request-response cycle, or call the next middleware.

**Demonstrated in:** `app.js`
- `express.json()` - Built-in middleware to parse JSON request bodies
- Custom logging middleware - Logs all incoming requests

```javascript
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});
```

### 8. HTTP Methods (Verbs)
RESTful APIs use different HTTP methods to indicate the type of operation:
- `GET` - Retrieve data
- `POST` - Create new resources
- `PUT` - Replace entire resources
- `PATCH` - Partially update resources
- `DELETE` - Remove resources

**Demonstrated in:** `app.js` - Each CRUD operation uses the appropriate HTTP method.

### 9. Resource-Based Routes
RESTful URL structure where routes represent resources (nouns) rather than actions (verbs).

**Demonstrated in:** `app.js` - All routes are based on the `/books` resource:
- `/books` - Collection operations
- `/books/:id` - Individual book operations

## Limitations

This API is designed for educational purposes and demonstration of Node.js concepts. **All changes to the book collection are stored only in memory during runtime.** When you restart the server, any modifications (created, updated, or deleted books) will be lost, and the data will reset to the original contents of `books.json`.

For a production application, you would need to:
- Implement persistent storage (write changes back to the file or use a database)
- Add authentication and authorization
- Implement more robust error handling
- Add request rate limiting
- Include comprehensive testing

## Author

**Yoseph Bedasa**

## Project Context

**BeXpert — Week 3: Node.js and Express**

This project was created as part of the BeXpert program to demonstrate fundamental concepts of building server-side applications with Node.js and Express, including:
- Setting up a Node.js project with npm
- Creating RESTful APIs with Express
- Working with asynchronous file operations
- Implementing CRUD operations
- Proper error handling and validation
- Following REST architectural principles
