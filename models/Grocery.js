
const mongoose = require("mongoose");

const grocerySchema = new mongoose.Schema({
    itemName: {
        type: String,
        required: true
    },
    quantity: {
        type: String,
        required: true
    },
    category: {
        type: String,
        default: "Other"
    },
    household: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    },
    status: {
        type: String,
        default: "Available"
    }
}, { timestamps: true });

module.exports = mongoose.model("Grocery", grocerySchema);

