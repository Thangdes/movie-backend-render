const app = require("./server.js");
const mongodb = require("mongodb");
const dotenv = require("dotenv");
const MoviesDAO = require("./dao/moviesDAO.js");
const ReviewsDAO = require("./dao/reviewsDAO.js");

dotenv.config();

const MongoClient = mongodb.MongoClient;
const port = process.env.PORT || 3000;

// ================ TRÌNH XỬ LÝ LỖI TOÀN CỤC (GLOBAL PROCESS ERROR HANDLERS) ================

// Bắt các lỗi không được xử lý (Uncaught Exceptions)
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down immediately...');
  console.error(err.name, err.message);
  console.error(err.stack);
  process.exit(1);
});

// Bắt các promise bị reject mà không có .catch() (Unhandled Promise Rejections)
process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION! Shutting down immediately...');
  console.error('Reason:', reason);
  console.error('Promise:', promise);
  process.exit(1);
});

// ================ KẾT NỐI MONGODB VÀ KHỞI ĐỘNG SERVER ================

let server;

const startServer = async () => {
  try {
    const client = await MongoClient.connect(process.env.MOVIEREVIEW_DB_URI);
    await MoviesDAO.injectDB(client);
    await ReviewsDAO.injectDB(client);
    console.log(`Connected to MongoDB successfully`);

    server = app.listen(port, () => {
      console.log(`Server running on port http://localhost:${port}`);
    });
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    console.log(`Server running without MongoDB`);

    server = app.listen(port, () => {
      console.log(`Server running on port http://localhost:${port}`);
    });
  }
};

// ================ GRACEFUL SHUTDOWN ================
let isShuttingDown = false;

const gracefulShutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`Received ${signal}. Starting graceful shutdown...`);

  // Timeout bảo về: force exit sau 10-30 giây
  const forceExitTimeout = setTimeout(() => {
    console.error('Graceful shutdown timeout. Forcing exit...');
    process.exit(1);
  }, 15000); // 15 giây (có thể điều chỉnh)

  try {
    // Dừng nhận request mới + chờ ongoing requests hoàn tất
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => {
          if (err) return reject(err);
          console.log('HTTP server closed (no longer accepting new connections.)');
          resolve();
        });
      });
    }

    // Đóng kết nối MongoDB (graceful)
    await MongoClient.connection.close();
    console.log('MongoDB connection closed gracefully.');

    clearTimeout(forceExitTimeout);
    console.log('Graceful shutdown completed successfully.');
    process.exit(exitCode);

  } catch (err) {
    console.error('Error during graceful shutdown:', err);
    clearTimeout(forceExitTimeout);
    process.exit(1);
  }
};

// Lắng nghe tín hiệu để dừng server một cách an toàn
process.on('SIGTERM', () => gracefulShutdown('SIGTERM', 0));
process.on('SIGINT', () => gracefulShutdown('SIGINT', 0));

// Khởi động server
startServer();

