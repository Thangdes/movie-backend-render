const mongodb = require("mongodb");
const ObjectId = mongodb.ObjectId;

let reviews;

module.exports = class ReviewsDAO {
  static async injectDB(conn) {
    if (reviews) {
      return;
    }
    try {
      const db = await conn.db(process.env.MOVIEREVIEW_NS);
      reviews = db.collection("reviews");
    } catch (e) {
      console.error(`Unable to connect to reviews collection: ${e}`);
    }
  }

  static async addReview(movieId, userInfo, review, date) {
    try {
      const reviewDoc = {
        movie_id: movieId,
        userinfo: userInfo,
        review: review,
        date: date,
      };
      return await reviews.insertOne(reviewDoc);
    } catch (e) {
      console.error(`Unable to add review: ${e}`);
      return { error: e };
    }
  }

  static async updateReview(reviewId, userId, review, date) {
    try {
      return await reviews.updateOne(
        { _id: new ObjectId(reviewId), "userinfo._id": userId },
        { $set: { review: review, date: date } }
      );
    } catch (e) {
      console.error(`Unable to update review: ${e}`);
      return { error: e };
    }
  }

  static async deleteReview(reviewId, userId) {
    try {
      return await reviews.deleteOne({
        _id: new ObjectId(reviewId),
        "userinfo._id": userId,
      });
    } catch (e) {
      console.error(`Unable to delete review: ${e}`);
      return { error: e };
    }
  }
};
