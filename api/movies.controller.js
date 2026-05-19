const MoviesDAO = require("../dao/moviesDAO.js");
const AppError = require("../utils/AppError.js");

class MoviesController {
  static async apiGetMovies(req, res, next) {
    const moviesPerPage = req.query.moviesPerPage
      ? parseInt(req.query.moviesPerPage)
      : 20;
    const page = req.query.page ? parseInt(req.query.page) : 0;

    let filters = {};
    if (req.query.rated) {
      filters.rated = req.query.rated;
    } else if (req.query.title) {
      filters.title = req.query.title;
    }

    const { moviesList, totalNumMovies } = await MoviesDAO.getMovies({
      filters,
      page,
      moviesPerPage,
    });

    let response = {
      success: true,
      movies: moviesList,
      page: page,
      filters: filters,
      entries_per_page: moviesPerPage,
      total_results: totalNumMovies,
    };
    res.json(response);
  }

  static async apiGetMovieById(req, res, next) {
    const movieId = req.params.id;
    const movie = await MoviesDAO.getMovieById(movieId);

    if (!movie) {
      throw new AppError("Movie not found", 404);
    }

    res.json({
      success: true,
      data: movie
    });
  }

  static async apiGetRatings(req, res, next) {
    const ratings = await MoviesDAO.getRatings();
    res.json({
      success: true,
      ratings
    });
  }
}

module.exports = MoviesController;
