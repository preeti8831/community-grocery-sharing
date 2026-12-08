
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema({
    itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Grocery",
        required: true
    },
    householdId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Household",
        required: true
    },
    message: {
        type: String
    },
    status: {
        type: String,
        default: "Pending"
    }
}, { timestamps: true });

module.exports = mongoose.model("Request", requestSchema);
