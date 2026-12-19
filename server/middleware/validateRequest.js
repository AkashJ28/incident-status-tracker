const mongoose = require("mongoose");

/**
 * Reject requests with an invalid MongoDB ObjectId parameter.
 */
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid incident ID format",
    });
  }

  return next();
};

module.exports = { validateObjectId };
