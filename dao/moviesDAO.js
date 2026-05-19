const mongodb = require("mongodb");
const ObjectId = mongodb.ObjectId;

let movies;
let reviews;

class MoviesDAO {

  // 🔥 inject DB
  static async injectDB(conn) {
    if (movies) return;

    try {
      const db = await conn.db(process.env.MOVIEREVIEW_NS);

      movies = db.collection("movies");
      reviews = db.collection("reviews");
    } catch (e) {
      console.error(`Không thể kết nối DB: ${e}`);
    }
  }

    // 🔥 getMovies
    static async getMovies({ filters = null, page = 0, moviesPerPage = 20 } = {}) {
      let query = {};

      if (filters) {
        if (filters.rated) {
          query.rated = filters.rated;
        } else if (filters.title) {
          query.title = { $regex: filters.title, $options: "i" };
        }
      }

      try {
        const cursor = await movies
          .find(query)
          .limit(moviesPerPage)
          .skip(moviesPerPage * page);

        const moviesList = await cursor.toArray();
        const totalNumMovies = await movies.countDocuments(query);

        return { moviesList, totalNumMovies };
      } catch (e) {
        console.error(`Lỗi getMovies: ${e}`);
        return { moviesList: [], totalNumMovies: 0 };
      }
    }

    // 🔥 getMovieById (QUAN TRỌNG NHẤT)
    static async getMovieById(id) {
        try {
            if (!ObjectId.isValid(id)) {
                return null;
            }

            let pipeline = [
                {
                    $match: {
                        _id: new ObjectId(id)
                    }
                },
                {
                    $lookup: {
                        from: "reviews",
                        let: { id: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $eq: [
                                            { $toString: "$movie_id" },
                                            { $toString: "$$id" }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "reviews"
                    }
                }
            ]

            return await movies.aggregate(pipeline).next()

        } catch (e) {
            console.error(`Lỗi getMovieById: ${e}`)
            throw e
        }
    }

    // 🔥 getRatings
    static async getRatings() {
        try {
            return await movies.distinct("rated")

        } catch (e) {
            console.error(`Lỗi getRatings: ${e}`)
            return []
        }
    }
}

module.exports = MoviesDAO;
