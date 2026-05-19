const express = require("express");
const MoviesController = require("./movies.controller.js");
const ReviewsController = require("./reviews.controller.js");
const asyncHandler = require("../utils/asyncHandler.js");

const router = express.Router();

// gọi controller
router.route("/").get(asyncHandler(MoviesController.apiGetMovies));
router.route("/ratings").get(asyncHandler(MoviesController.apiGetRatings));
router
  .route("/review")
  .post(asyncHandler(ReviewsController.apiPostReview))
  .put(asyncHandler(ReviewsController.apiUpdateReview))
  .delete(asyncHandler(ReviewsController.apiDeleteReview));
router.route("/id/:id").get(asyncHandler(MoviesController.apiGetMovieById));
router.route("/:id").get(asyncHandler(MoviesController.apiGetMovieById));

module.exports = router;
