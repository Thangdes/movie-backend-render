const ReviewsDAO = require("../dao/reviewsDAO.js");
const AppError = require("../utils/AppError.js");

class ReviewsController {

    // 🔥 Thêm review (POST)
    static async apiPostReview(req, res, next) {
        const { movie_id, review, name, mssv } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (!movie_id || !review || !name || !mssv) {
            throw new AppError("Missing required fields", 400);
        }

        const userInfo = {
            name,
            _id: mssv
        };

        const date = new Date();

        const response = await ReviewsDAO.addReview(
            movie_id,
            userInfo,
            review,
            date
        );

        // Kiểm tra lỗi từ DAO
        if (response.error) {
            throw new AppError("Failed to add review", 500);
        }

        res.status(201).json({
            success: true,
            message: "Review added successfully",
            insertedId: response.insertedId
        });
    }

    // 🔥 Sửa review (PUT)
    static async apiUpdateReview(req, res, next) {
        const { review_id, mssv, review } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (!review_id || !mssv || !review) {
            throw new AppError("Missing required fields", 400);
        }

        const date = new Date();

        const reviewResponse = await ReviewsDAO.updateReview(
            review_id,
            mssv,
            review,
            date
        );

        if (reviewResponse.error) {
            throw new AppError("Failed to update review", 500);
        }

        // Kiểm tra không có document nào được update
        if (reviewResponse.modifiedCount === 0) {
            throw new AppError("Review not found or MSSV is incorrect", 404);
        }

        res.json({
            success: true,
            message: "Review updated successfully"
        });
    }

    // 🔥 Xoá review (DELETE)
    static async apiDeleteReview(req, res, next) {
        const { review_id, mssv } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (!review_id || !mssv) {
            throw new AppError("Missing required fields", 400);
        }

        const deleteResponse = await ReviewsDAO.deleteReview(
            review_id,
            mssv
        );

        if (deleteResponse.error) {
            throw new AppError("Failed to delete review", 500);
        }

        // Kiểm tra không xoá được gì
        if (deleteResponse.deletedCount === 0) {
            throw new AppError("Review not found or MSSV is incorrect", 404);
        }

        res.json({
            success: true,
            message: "Review deleted successfully"
        });
    }
}

module.exports = ReviewsController;