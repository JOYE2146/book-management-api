import app from './app.js';
import { PORT } from './config.js';
import { loadBooks } from './books.js';
async function startServer() {
  try {
    // Load books from file into memory before starting the server
    await loadBooks();
    // Start the Express server
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(` Books endpoint: http://localhost:${PORT}/books`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
