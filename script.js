const form = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

let transactions = JSON.parse(
  localStorage.getItem("transactions") || "[]"
);

let expenseChart = null;

// Set today's date by default
dateInput.value = new Date().toLocaleDateString("en-CA");

// Save data in browser storage
function saveData() {
  localStorage.setItem(
    "transactions",
    JSON.stringify(transactions)
  );
}

// Add new transaction
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!description || !Number.isFinite(amount) ||
      amount <= 0 || !date) {
    alert("Please enter valid transaction details.");
    return;
  }

  const transaction = {
    id: Date.now().toString() + Math.random(),
    description,
    amount,
    type,
    category,
    date
  };

  transactions.push(transaction);

  saveData();
  displayTransactions();
  updateSummary();
  updateChart();

  form.reset();
  dateInput.value = new Date().toLocaleDateString("en-CA");
});

// Display transaction history
function displayTransactions() {
  const list = document.getElementById("transactionList");

  list.innerHTML = "";

  if (transactions.length === 0) {
    list.innerHTML = "<p>No transactions added yet.</p>";
    return;
  }

  const sorted = [...transactions].sort(
    (a, b) => b.date.localeCompare(a.date)
  );

  sorted.forEach(function(t) {
    const item = document.createElement("div");
    item.className = "transaction";

    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = t.description;

    const info = document.createElement("small");
    info.textContent = `${t.category} | ${t.date}`;

    details.append(title, info);

    const right = document.createElement("div");
    right.className = "right";

    const value = document.createElement("strong");
    value.textContent =
      `${t.type === "income" ? "+" : "-"}₹${t.amount.toFixed(2)}`;

    value.style.color =
      t.type === "income" ? "#16a36a" : "#dc4545";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function() {
      deleteTransaction(t.id);
    });

    right.append(value, deleteButton);
    item.append(details, right);
    list.appendChild(item);
  });
}

// Calculate total income, expenses and balance
function updateSummary() {
  const income = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  document.getElementById("income").textContent =
    "₹" + income.toFixed(2);

  document.getElementById("expense").textContent =
    "₹" + expense.toFixed(2);

  document.getElementById("balance").textContent =
    "₹" + balance.toFixed(2);
}

// Delete a transaction
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);

  saveData();
  displayTransactions();
  updateSummary();
  updateChart();
}

// Draw expense category chart
function updateChart() {
  const categoryTotals = {};

  transactions
    .filter(t => t.type === "expense")
    .forEach(t => {
      categoryTotals[t.category] =
        (categoryTotals[t.category] || 0) + t.amount;
    });

  const labels = Object.keys(categoryTotals);
  const values = Object.values(categoryTotals);

  if (expenseChart) {
    expenseChart.destroy();
  }

  expenseChart = new Chart(
    document.getElementById("expenseChart"),
    {
      type: "doughnut",
      data: {
        labels: labels,
        datasets: [{
          data: values,
          backgroundColor: [
            "#3158a5",
            "#16a36a",
            "#e9a23b",
            "#dc4545",
            "#8e65bb",
            "#45a5b5",
            "#777777"
          ]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    }
  );
}

// Load saved data when the page opens
displayTransactions();
updateSummary();
updateChart();