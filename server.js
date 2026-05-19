const express = require("express");
const cors = require("cors");
const movies = require("./api/movies.route.js");
const dns = require("dns");
const { errorHandler, notFoundHandler } = require("./middlewares/error.middleware.js");

const app = express();

dns.setServers(["1.1.1.1", "8.8.8.8"]);    

// middleware
app.use(cors());
app.use(express.json());

// routing chính
app.use("/api/v1/movies", movies);

// Middleware cho route không tồn tại (404) - phải trước error handler
app.use(notFoundHandler);

// Global error middleware - phải ở cuối cùng
app.use(errorHandler);

module.exports = app;
