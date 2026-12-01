// ============================================
// PERSONAL EXPENSE TRACKER
// Complete JavaScript Functionality
// ============================================


// ============================================
// 1. GET HTML ELEMENTS
// ============================================

const form = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const editIdInput = document.getElementById("editId");
const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");

const monthFilter = document.getElementById("monthFilter");
const clearFilter = document.getElementById("clearFilter");
const exportCsv = document.getElementById("exportCsv");

const budgetForm = document.getElementById("budgetForm");
const budgetAmount = document.getElementById("budgetAmount");
const budgetStatus = document.getElementById("budgetStatus");

const transactionList =
  document.getElementById("transactionList");


// ============================================
// 2. LOAD DATA FROM LOCAL STORAGE
// ============================================

function loadStorage(key, fallback) {
  try {
    const data = localStorage.getItem(key);

    return data ? JSON.parse(data) : fallback;

  } catch (error) {
    console.error("Could not load saved data:", error);
    return fallback;
  }
}

let transactions = loadStorage("transactions", []);
let budgets = loadStorage("monthlyBudgets", {});

if (!Array.isArray(transactions)) {
  transactions = [];
}

if (
  !budgets ||
  typeof budgets !== "object" ||
  Array.isArray(budgets)
) {
  budgets = {};
}

let expenseChart = null;


// ============================================
// 3. DATE FUNCTIONS
// ============================================

function getToday() {

  const today = new Date();

  const year = today.getFullYear();

  const month = String(
    today.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    today.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getCurrentMonth() {
  return getToday().slice(0, 7);
}

function getBudgetMonth() {
  return monthFilter.value || getCurrentMonth();
}

dateInput.value = getToday();
monthFilter.value = getCurrentMonth();


// ============================================
// 4. SAVE DATA
// ============================================

function saveData() {

  try {

    localStorage.setItem(
      "transactions",
      JSON.stringify(transactions)
    );

    localStorage.setItem(
      "monthlyBudgets",
      JSON.stringify(budgets)
    );

    return true;

  } catch (error) {

    console.error("Could not save data:", error);

    alert(
      "Unable to save data. Your browser storage may be full."
    );

    return false;
  }
}


// ============================================
// 5. FILTER TRANSACTIONS BY MONTH
// ============================================

function getFilteredTransactions() {

  const selectedMonth = monthFilter.value;

  if (!selectedMonth) {
    return transactions;
  }

  return transactions.filter(function(t) {

    return t.date.startsWith(selectedMonth);

  });
}


// ============================================
// 6. ADD OR EDIT TRANSACTION
// ============================================

form.addEventListener("submit", function(event) {

  event.preventDefault();

  const description = descriptionInput.value.trim();

  const amount = Number(amountInput.value);

  const type = typeInput.value;

  const category = categoryInput.value;

  const date = dateInput.value;

  if (
    !description ||
    description.length > 60 ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !date ||
    !["income", "expense"].includes(type)
  ) {

    alert("Please enter valid transaction details.");

    return;
  }

  const editId = editIdInput.value;

  if (editId) {

    // UPDATE EXISTING TRANSACTION

    const index = transactions.findIndex(
      t => t.id === editId
    );

    if (index === -1) {

      alert("Transaction not found.");

      resetForm();

      return;
    }

    transactions[index] = {
      ...transactions[index],
      description,
      amount,
      type,
      category,
      date
    };

  } else {

    // ADD NEW TRANSACTION

    const transaction = {

      id: Date.now().toString() +
          Math.random().toString(36).slice(2),

      description,
      amount,
      type,
      category,
      date

    };

    transactions.push(transaction);

  }

  if (saveData()) {

    resetForm();

    refreshApp();

  }

});


// ============================================
// 7. EDIT TRANSACTION
// ============================================

function editTransaction(id) {

  const transaction = transactions.find(
    t => t.id === id
  );

  if (!transaction) {
    alert("Transaction not found.");
    return;
  }

  descriptionInput.value = transaction.description;

  amountInput.value = transaction.amount;

  typeInput.value = transaction.type;

  categoryInput.value = transaction.category;

  dateInput.value = transaction.date;

  editIdInput.value = transaction.id;

  submitBtn.textContent = "Save Changes";

  cancelEdit.hidden = false;

  form.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

}


// ============================================
// 8. RESET FORM AND CANCEL EDIT
// ============================================

function resetForm() {

  form.reset();

  editIdInput.value = "";

  submitBtn.textContent = "Add Transaction";

  cancelEdit.hidden = true;

  dateInput.value = getToday();

}

cancelEdit.addEventListener(
  "click",
  resetForm
);


// ============================================
// 9. DELETE TRANSACTION
// ============================================

function deleteTransaction(id) {

  const confirmed = confirm(
    "Are you sure you want to delete this transaction?"
  );

  if (!confirmed) {
    return;
  }

  const oldTransactions = [...transactions];

  transactions = transactions.filter(
    t => t.id !== id
  );

  if (editIdInput.value === id) {
    resetForm();
  }

  if (saveData()) {

    refreshApp();

  } else {

    transactions = oldTransactions;

  }

}


// ============================================
// 10. DISPLAY TRANSACTION HISTORY
// ============================================

function displayTransactions() {

  transactionList.innerHTML = "";

  const filtered = getFilteredTransactions();

  const sorted = [...filtered].sort(
    (a, b) => b.date.localeCompare(a.date)
  );

  if (sorted.length === 0) {

    const empty = document.createElement("p");

    empty.className = "empty-message";

    empty.textContent = "No transactions found.";

    transactionList.appendChild(empty);

    return;
  }

  sorted.forEach(function(t) {

    const item = document.createElement("div");

    item.className = "transaction";

    // TRANSACTION DETAILS

    const details = document.createElement("div");

    details.className = "transaction-details";

    const title = document.createElement("strong");

    title.textContent = t.description;

    const info = document.createElement("small");

    info.textContent =
      `${t.category} | ${t.date}`;

    details.append(title, info);


    // TRANSACTION AMOUNT

    const right = document.createElement("div");

    right.className = "transaction-right";

    const value = document.createElement("span");

    value.className = "transaction-amount";

    const sign = t.type === "income" ? "+" : "-";

    value.textContent =
      `${sign}₹${t.amount.toFixed(2)}`;

    value.style.color =
      t.type === "income" ? "#16a36a" : "#dc4545";


    // EDIT BUTTON

    const editButton = document.createElement("button");

    editButton.className = "edit-btn";

    editButton.textContent = "Edit";

    editButton.addEventListener("click", function() {

      editTransaction(t.id);

    });


    // DELETE BUTTON

    const deleteButton = document.createElement("button");

    deleteButton.className = "delete-btn";

    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function() {

      deleteTransaction(t.id);

    });


    right.append(
      value,
      editButton,
      deleteButton
    );

    item.append(
      details,
      right
    );

    transactionList.appendChild(item);

  });

}


// ============================================
// 11. CALCULATE TOTAL INCOME AND EXPENSES
// ============================================

function updateSummary() {

  const filtered = getFilteredTransactions();

  const income = filtered

    .filter(t => t.type === "income")

    .reduce(
      (sum, t) => sum + t.amount,
      0
    );

  const expense = filtered

    .filter(t => t.type === "expense")

    .reduce(
      (sum, t) => sum + t.amount,
      0
    );

  const balance = income - expense;

  document.getElementById("income").textContent =
    "₹" + income.toFixed(2);

  document.getElementById("expense").textContent =
    "₹" + expense.toFixed(2);

  document.getElementById("balance").textContent =
    "₹" + balance.toFixed(2);

}


// ============================================
// 12. MONTHLY BUDGET
// ============================================

budgetForm.addEventListener("submit", function(event) {

  event.preventDefault();

  const amount = Number(budgetAmount.value);

  if (
    !Number.isFinite(amount) ||
    amount <= 0
  ) {

    alert("Please enter a valid monthly budget.");

    return;
  }

  const month = getBudgetMonth();

  const previousBudget = budgets[month];

  budgets[month] = amount;

  if (saveData()) {

    updateBudget();

    budgetAmount.value = amount;

  } else {

    if (previousBudget === undefined) {
      delete budgets[month];
    } else {
      budgets[month] = previousBudget;
    }

  }

});


// DISPLAY MONTHLY BUDGET

function updateBudget() {

  const month = getBudgetMonth();

  const budget = Number(budgets[month] || 0);

  const spent = getFilteredTransactions()

    .filter(t => t.type === "expense")

    .reduce(
      (sum, t) => sum + t.amount,
      0
    );

  budgetStatus.innerHTML = "";

  if (budget <= 0) {

    const message = document.createElement("p");

    message.className = "budget-message";

    message.textContent =
      `No budget set for ${month}. Enter a budget above.`;

    budgetStatus.appendChild(message);

    return;
  }

  const percentage = (spent / budget) * 100;

  const remaining = budget - spent;

  const progress = Math.min(percentage, 100);


  // BUDGET INFORMATION

  const budgetText = document.createElement("p");

  budgetText.className = "budget-message";

  budgetText.textContent =
    `Monthly Budget: ₹${budget.toFixed(2)}`;


  const spentText = document.createElement("p");

  spentText.className = "budget-message";

  spentText.textContent =
    `Amount Spent: ₹${spent.toFixed(2)}`;


  // PROGRESS BAR

  const progressBar = document.createElement("div");

  progressBar.className = "budget-progress";

  const progressFill = document.createElement("div");

  progressFill.className = "progress-fill";

  progressFill.style.width = `${progress}%`;

  progressFill.style.background =
    percentage > 100 ? "#dc4545" : "#16a36a";

  progressBar.appendChild(progressFill);


  // BUDGET PERCENTAGE

  const percentageText = document.createElement("p");

  percentageText.className = "budget-message";

  percentageText.textContent =
    `${percentage.toFixed(1)}% of your budget used`;


  // REMAINING BUDGET OR WARNING

  const result = document.createElement("p");

  if (remaining >= 0) {

    result.className = "budget-success";

    result.textContent =
      `✓ ₹${remaining.toFixed(2)} remaining`;

  } else {

    result.className = "budget-warning";

    result.textContent =
      `⚠ Budget exceeded by ₹${Math.abs(remaining).toFixed(2)}`;

  }


  budgetStatus.append(
    budgetText,
    spentText,
    progressBar,
    percentageText,
    result
  );

}


// ============================================
// 13. EXPENSE BREAKDOWN CHART
// ============================================

function updateChart() {

  const categoryTotals = {};

  getFilteredTransactions()

    .filter(t => t.type === "expense")

    .forEach(function(t) {

      categoryTotals[t.category] =
        (categoryTotals[t.category] || 0) + t.amount;

    });

  const labels = Object.keys(categoryTotals);

  const values = Object.values(categoryTotals);

  if (expenseChart) {

    expenseChart.destroy();

    expenseChart = null;

  }

  const canvas = document.getElementById("expenseChart");

  const ctx = canvas.getContext("2d");

  if (labels.length === 0) {

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    return;
  }

  expenseChart = new Chart(ctx, {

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
          "#777777",
          "#c56c9a",
          "#779c45",
          "#a17d55"
        ],

        borderWidth: 2,

        borderColor: "#ffffff"

      }]

    },

    options: {

      responsive: true,

      maintainAspectRatio: false,

      plugins: {

        legend: {

          position: "bottom"

        },

        tooltip: {

          callbacks: {

            label: function(context) {

              return context.label +
                ": ₹" +
                Number(context.raw).toFixed(2);

            }

          }

        }

      }

    }

  });

}


// ============================================
// 14. EXPORT TRANSACTIONS AS CSV
// ============================================

exportCsv.addEventListener("click", function() {

  const filtered = getFilteredTransactions();

  if (filtered.length === 0) {

    alert("No transactions available to export.");

    return;
  }

  const headers = [
    "Date",
    "Description",
    "Category",
    "Type",
    "Amount"
  ];


  // ESCAPE CSV VALUES

  function escapeCsv(value) {

    let text = String(value ?? "");

    // Prevent spreadsheet formula injection

    if (/^[\s]*[=+\-@]/.test(text)) {

      text = "'" + text;

    }

    return '"' +
      text.replace(/"/g, '""') +
      '"';

  }


  // CREATE CSV ROWS

  const rows = filtered.map(function(t) {

    return [

      t.date,

      t.description,

      t.category,

      t.type,

      t.amount

    ];

  });


  // CONVERT DATA INTO CSV

  const csvContent = [

    headers,

    ...rows

  ]

    .map(row =>

      row.map(escapeCsv).join(",")

    )

    .join("\r\n");


  // CREATE DOWNLOAD FILE

  const blob = new Blob(

    ["\uFEFF" + csvContent],

    {
      type: "text/csv;charset=utf-8;"
    }

  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = "expense-report.csv";

  document.body.appendChild(link);

  link.click();

  link.remove();

  URL.revokeObjectURL(url);

});


// ============================================
// 15. MONTH FILTER EVENTS
// ============================================

monthFilter.addEventListener("change", function() {

  resetForm();

  refreshApp();

});


// SHOW ALL TRANSACTIONS

clearFilter.addEventListener("click", function() {

  monthFilter.value = "";

  refreshApp();

});


// ============================================
// 16. REFRESH ENTIRE APPLICATION
// ============================================

function refreshApp() {

  displayTransactions();

  updateSummary();

  updateBudget();

  updateChart();

  budgetAmount.value =
    budgets[getBudgetMonth()] || "";

}


// ============================================
// 17. INITIALIZE APPLICATION
// ============================================

refreshApp();
