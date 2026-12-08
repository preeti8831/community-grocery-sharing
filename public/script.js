
const API = "/api";

// Display household groceries
async function loadGroceries() {
    const response = await fetch(`${API}/groceries`);
    const items = await response.json();

    document.getElementById("groceryCount").textContent = items.length;

    document.getElementById("groceryList").innerHTML =
        items.map(item => `
            <div class="card">
                <h3>${escapeHTML(item.name)}</h3>
                <p>Quantity: ${escapeHTML(item.quantity)}</p>
                <p>Category: ${escapeHTML(item.category)}</p>
            </div>
        `).join("");
}

// Add household grocery
document.getElementById("groceryForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const grocery = {
        name: document.getElementById("groceryName").value.trim(),
        quantity: document.getElementById("groceryQuantity").value.trim(),
        category: document.getElementById("groceryCategory").value
    };

    const response = await fetch(`${API}/groceries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(grocery)
    });

    const result = await response.json();
    alert(result.message);

    if (response.ok) {
        e.target.reset();
        loadGroceries();
    }
});

// Display community shares
async function loadShares() {
    const response = await fetch(`${API}/shares`);
    const items = await response.json();

    document.getElementById("shareCount").textContent = items.length;

    document.getElementById("shareList").innerHTML =
        items.map(item => `
            <div class="card">
                <h3>${escapeHTML(item.name)}</h3>
                <p>Quantity: ${escapeHTML(item.quantity)}</p>
                <p>Pickup: ${escapeHTML(item.location)}</p>
                <p>Status: ${escapeHTML(item.status)}</p>
                ${item.status === "Available" ? `
                    <button onclick="requestItem('${item.id}')">
                        Request Item
                    </button>
                ` : ""}
            </div>
        `).join("");
}

// Share grocery
document.getElementById("shareForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const item = {
        name: document.getElementById("shareName").value.trim(),
        quantity: document.getElementById("shareQuantity").value.trim(),
        location: document.getElementById("shareLocation").value.trim()
    };

    const response = await fetch(`${API}/shares`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    });

    const result = await response.json();
    alert(result.message);

    if (response.ok) {
        e.target.reset();
        loadShares();
    }
});

// Request a shared item
async function requestItem(itemId) {
    const household = prompt("Enter your household name:");

    if (!household || !household.trim()) return;

    const response = await fetch(`${API}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            itemId,
            household: household.trim()
        })
    });

    const result = await response.json();
    alert(result.message);

    if (response.ok) {
        loadRequests();
    }
}

// Load requests
async function loadRequests() {
    const response = await fetch(`${API}/requests`);
    const requests = await response.json();

    document.getElementById("requestCount").textContent = requests.length;
}

// Community shopping list
async function loadShoppingList() {
    const response = await fetch(`${API}/shopping-list`);
    const items = await response.json();

    document.getElementById("shoppingList").innerHTML =
        items.map(item => `
            <div class="card">
                <h3>${escapeHTML(item.name)}</h3>
                <p>Needed by: ${escapeHTML(item.household)}</p>
            </div>
        `).join("");
}

// Add shopping requirement
document.getElementById("shoppingForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const item = {
        name: document.getElementById("shoppingName").value.trim(),
        household: document.getElementById("shoppingHousehold").value.trim()
    };

    const response = await fetch(`${API}/shopping-list`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    });

    const result = await response.json();
    alert(result.message);

    if (response.ok) {
        e.target.reset();
        loadShoppingList();
    }
});

// Prevent HTML injection when displaying user input
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Load all information
async function loadDashboard() {
    try {
        await Promise.all([
            loadGroceries(),
            loadShares(),
            loadRequests(),
            loadShoppingList()
        ]);
    } catch (error) {
        console.error("Unable to load application data:", error);
        alert("Unable to connect to the server. Please check the backend.");
    }
}

loadDashboard();

// Display household groceries with Edit and Delete buttons
async function loadGroceries() {
    const response = await fetch(`${API}/groceries`);
    const items = await response.json();

    document.getElementById("groceryCount").textContent = items.length;

    document.getElementById("groceryList").innerHTML =
        items.map(item => `
            <div class="card">
                <h3>${escapeHTML(item.name)}</h3>
                <p>Quantity: ${escapeHTML(item.quantity)}</p>
                <p>Category: ${escapeHTML(item.category)}</p>

                <button onclick="editGrocery('${item.id}')">
                    Edit
                </button>

                <button onclick="deleteGrocery('${item.id}')">
                    Delete
                </button>
            </div>
        `).join("");
}

// Edit grocery
async function editGrocery(id) {
    const name = prompt("Enter updated grocery name:");
    if (!name || !name.trim()) return;

    const quantity = prompt("Enter updated quantity:");
    if (!quantity || !quantity.trim()) return;

    const category = prompt("Enter updated category:");
    if (!category || !category.trim()) return;

    const response = await fetch(`${API}/groceries/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: name.trim(),
            quantity: quantity.trim(),
            category: category.trim()
        })
    });

    const result = await response.json();
    alert(result.message);

    if (response.ok) {
        loadGroceries();
    }
}

// Delete grocery
async function deleteGrocery(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this grocery?"
    );

    if (!confirmDelete) return;

    const response = await fetch(`${API}/groceries/${id}`, {
        method: "DELETE"
    });

    const result = await response.json();
    alert(result.message);

    if (response.ok) {
        loadGroceries();
    }
}
