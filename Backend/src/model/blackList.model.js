const mongoose = require("mongoose");

const blackListSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "Token is required for blacklisting"],
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 86400 // 1 day in seconds (TTL index for automatic MongoDB cleanup)
    }
}, {
    timestamps: true
});

const blackListData = mongoose.model("blackListToken", blackListSchema);

module.exports = blackListData;
