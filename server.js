
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Grocery = require("./models/Grocery");
const Household = require("./models/Household");
const Request = require("./models/Request");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const dataFile = path.join(__dirname, "data.json");

// Connect MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");
    })
    .catch((error) => {
        console.log("MongoDB Connection Failed:", error.message);
    });

// Read JSON data
function readData() {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

// Save JSON data
function saveData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Regular groceries (JSON)
app.get("/api/groceries", (req, res) => {
    const data = readData();
    res.json(data.groceries);
});

app.post("/api/groceries", (req, res) => {
    const data = readData();
    const { name, quantity, category } = req.body;

    if (!name || !quantity || !category) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    const grocery = {
        id: Date.now().toString(),
        name,
        quantity,
        category
    };

    data.groceries.push(grocery);
    saveData(data);

    res.status(201).json({
        message: "Grocery added successfully",
        grocery
    });
});

// Get shared groceries (MongoDB)
app.get("/api/shares", async (req, res) => {
    try {
        const items = await Grocery.find().sort({ createdAt: -1 });

        res.json(items.map(item => ({
            id: item._id.toString(),
            name: item.itemName,
            quantity: item.quantity,
            category: item.category,
            household: item.household,
            location: item.location,
            status: item.status
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Share grocery (MongoDB)
app.post("/api/shares", async (req, res) => {
    try {
        const { name, quantity, location, category, household } = req.body;

        if (!name || !quantity || !location) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        const item = await Grocery.create({
            itemName: name,
            quantity,
            category: category || "Other",
            household: household || "Community member",
            location,
            status: "Available"
        });

        res.status(201).json({
            message: "Item shared successfully",
            item: {
                id: item._id.toString(),
                name: item.itemName,
                quantity: item.quantity,
                location: item.location,
                status: item.status
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get community requests (MongoDB)
app.get("/api/requests", async (req, res) => {
    try {
        const requests = await Request.find()
            .populate("itemId")
            .populate("householdId")
            .sort({ createdAt: -1 });

        res.json(requests.map(request => ({
            id: request._id.toString(),
            itemId: request.itemId?._id.toString(),
            itemName: request.itemId?.itemName,
            household: request.householdId?.householdName,
            status: request.status,
            message: request.message
        })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Request a shared grocery (MongoDB)
app.post("/api/requests", async (req, res) => {
    try {
        const { itemId, household, message } = req.body;

        if (!itemId || !household) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (!mongoose.isValidObjectId(itemId)) {
            return res.status(400).json({
                message: "Invalid grocery item ID"
            });
        }

        const item = await Grocery.findById(itemId);

        if (!item || item.status !== "Available") {
            return res.status(404).json({
                message: "Item is unavailable"
            });
        }

        // Find or create household
        let home = await Household.findOne({
            householdName: household
        });

        if (!home) {
            home = await Household.create({
                householdName: household,
                block: "Not specified"
            });
        }

        const request = await Request.create({
            itemId: item._id,
            householdId: home._id,
            message: message || "",
            status: "Pending"
        });

        res.status(201).json({
            message: "Request submitted successfully",
            request: {
                id: request._id.toString(),
                itemId: item._id.toString(),
                household: home.householdName,
                status: request.status
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Shopping list (JSON)
app.get("/api/shopping-list", (req, res) => {
    const data = readData();
    res.json(data.shoppingList);
});

app.post("/api/shopping-list", (req, res) => {
    const data = readData();
    const { name, household } = req.body;

    if (!name || !household) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    data.shoppingList.push({
        id: Date.now().toString(),
        name,
        household
    });

    saveData(data);

    res.status(201).json({
        message: "Shopping need added"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
// Edit grocery
app.put("/api/groceries/:id", (req, res) => {
    const data = readData();
    const id = req.params.id;

    const grocery = data.groceries.find(
        item => item.id === id
    );

    if (!grocery) {
        return res.status(404).json({
            message: "Grocery not found"
        });
    }

    const { name, quantity, category } = req.body;

    grocery.name = name || grocery.name;
    grocery.quantity = quantity || grocery.quantity;
    grocery.category = category || grocery.category;

    saveData(data);

    res.json({
        message: "Grocery updated successfully",
        grocery
    });
});
// Delete grocery
app.delete("/api/groceries/:id", (req, res) => {
    const data = readData();
    const id = req.params.id;

    const index = data.groceries.findIndex(
        item => item.id === id
    );

    if (index === -1) {
        return res.status(404).json({
            message: "Grocery not found"
        });
    }

    data.groceries.splice(index, 1);

    saveData(data);

    res.json({
        message: "Grocery deleted successfully"
    });
});

// Edit a community shared grocery
app.put("/api/shares/:id", async (req, res) => {
    try {
        const { name, quantity, location } = req.body;

        const updatedItem = await Grocery.findByIdAndUpdate(
            req.params.id,
            {
                itemName: name,
                quantity: quantity,
                location: location
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedItem) {
            return res.status(404).json({
                message: "Shared grocery not found"
            });
        }

        res.json({
            message: "Shared grocery updated successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to update shared grocery"
        });
    }
});


// Delete a community shared grocery
app.delete("/api/shares/:id", async (req, res) => {
    try {
        const deletedItem = await Grocery.findByIdAndDelete(
            req.params.id
        );

        if (!deletedItem) {
            return res.status(404).json({
                message: "Shared grocery not found"
            });
        }

        res.json({
            message: "Shared grocery deleted successfully"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Unable to delete shared grocery"
        });
    }
});
