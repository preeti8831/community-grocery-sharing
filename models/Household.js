
const mongoose = require("mongoose");

const householdSchema = new mongoose.Schema({
    householdName: {
        type: String,
        required: true
    },
    block: {
        type: String,
        required: true
    },
    contact: {
        type: String
    },
    members: {
        type: Number,
        default: 1
    }
}, { timestamps: true });

module.exports = mongoose.model("Household", householdSchema);
