
const budgetInput = document.getElementById("budget");
const saveBudgetBtn = document.getElementById("save-budget");
const expenseForm = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");
const totalSpent = document.getElementById("total-spent");
const remaining = document.getElementById("remaining");
const clearAllBtn = document.getElementById("clear-all");
const formMessage = document.getElementById("form-message");

const categories = ["Food", "Transport", "Study", "Personal", "Other"];

let budget = Number(localStorage.getItem("studentBudget")) || 0;
let expenses = JSON.parse(localStorage.getItem("studentExpenses") || "[]");

budgetInput.value = budget || "";

function saveData() {
  localStorage.setItem("studentBudget", String(budget));
  localStorage.setItem("studentExpenses", JSON.stringify(expenses));
}

function formatMoney(amount) {
  return "Rs. " + Number(amount).toLocaleString("en-IN");
}

function updateDashboard() {
  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const balance = budget - total;
  const percentage = budget > 0 ? (total / budget) * 100 : 0;

  totalSpent.textContent = formatMoney(total);
  remaining.textContent = formatMoney(balance);
  remaining.style.color = balance < 0 ? "#ff656d" : "#35d49a";

  const percentElement = document.getElementById("budget-percent");
  const progress = document.getElementById("budget-progress");

  percentElement.textContent = Math.round(percentage) + "%";

  progress.style.display = "block";
  progress.style.height = "100%";
  progress.style.width = Math.min(percentage, 100) + "%";
  progress.style.background = percentage > 100
    ? "#ff656d"
    : "linear-gradient(90deg, #ff9b50, #ff7028)";

  document.getElementById("progress-spent").textContent =
    formatMoney(total);

  document.getElementById("progress-budget").textContent =
    formatMoney(budget);

  const message = document.getElementById("budget-message");
  message.className = "budget-message";

  if (budget <= 0) {
    message.textContent = "Set your monthly budget to start tracking.";
  } else if (percentage > 100) {
    message.textContent = "Budget exceeded! Review your spending.";
    message.classList.add("warning");
  } else if (percentage >= 80) {
    message.textContent = "Careful! You've used most of your budget.";
    message.classList.add("warning");
  } else {
    message.textContent = "You're managing your budget well!";
    message.classList.add("safe");
  }

  updateAnalytics(total);
}

function updateAnalytics(total) {
  const container = document.getElementById("category-analytics");
  container.innerHTML = "";

  if (expenses.length === 0) {
    container.innerHTML =
      '<p class="empty">Add expenses to see your analytics.</p>';
    return;
  }

  categories.forEach(category => {
    const amount = expenses
      .filter(item =>
        String(item.category || "").trim().toLowerCase() ===
        category.toLowerCase()
      )
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    if (amount <= 0) return;

    const percentage = total > 0 ? (amount / total) * 100 : 0;

    const row = document.createElement("div");
    row.className = "category-row";

    const heading = document.createElement("div");
    heading.className = "category-heading";

    const name = document.createElement("span");
    name.textContent = category;

    const percent = document.createElement("span");
    percent.textContent = Math.round(percentage) + "%";

    heading.append(name, percent);

    const track = document.createElement("div");
    track.className = "category-track";

    const fill = document.createElement("div");
    fill.className = "category-fill";
    fill.style.display = "block";
    fill.style.height = "100%";
    fill.style.width = percentage + "%";

    track.appendChild(fill);

    const amountText = document.createElement("p");
    amountText.className = "category-total";
    amountText.textContent = formatMoney(amount);

    row.append(heading, track, amountText);
    container.appendChild(row);
  });
}

function displayExpenses() {
  expenseList.innerHTML = "";

  if (expenses.length === 0) {
    expenseList.innerHTML =
      '<p class="empty">No expenses yet. Add your first record!</p>';
    updateDashboard();
    return;
  }

  [...expenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach(expense => {
      const item = document.createElement("div");
      item.className = "expense-item";

      const info = document.createElement("div");
      info.className = "expense-info";

      const name = document.createElement("strong");
      name.textContent = expense.title;

      const details = document.createElement("small");
      details.textContent = `${expense.category} • ${expense.date}`;

      info.append(name, details);

      const right = document.createElement("div");
      right.className = "expense-right";

      const amount = document.createElement("strong");
      amount.textContent = formatMoney(expense.amount);

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-btn";
      deleteButton.textContent = "Delete";

      deleteButton.addEventListener("click", () => {
        expenses = expenses.filter(entry => entry.id !== expense.id);
        saveData();
        displayExpenses();
      });

      right.append(amount, deleteButton);
      item.append(info, right);
      expenseList.appendChild(item);
    });

  updateDashboard();
}

saveBudgetBtn.addEventListener("click", () => {
  const value = Number(budgetInput.value);

  if (budgetInput.value.trim() === "" ||
      !Number.isFinite(value) || value < 0) {
    alert("Please enter a valid budget.");
    return;
  }

  budget = value;
  saveData();
  updateDashboard();

  alert("Monthly budget saved!");
});

expenseForm.addEventListener("submit", event => {
  event.preventDefault();

  const title = document.getElementById("title").value.trim();
  const amount = Number(document.getElementById("amount").value);
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;

  if (!title || !Number.isFinite(amount) || amount <= 0 || !date) {
    formMessage.textContent = "Please enter valid expense details.";
    return;
  }

  expenses.push({
    id: Date.now(),
    title,
    amount,
    category,
    date
  });

  saveData();
  displayExpenses();
  expenseForm.reset();

  formMessage.textContent = "Expense added successfully!";
});

clearAllBtn.addEventListener("click", () => {
  if (expenses.length === 0) return;

  if (confirm("Are you sure you want to delete all expenses?")) {
    expenses = [];
    saveData();
    displayExpenses();
  }
});

displayExpenses();

/* FIX: BUDGET AND CATEGORY BARS */

.progress-track {
  display: block !important;
  width: 100% !important;
  height: 14px !important;
  min-height: 14px;
  background: #30394a !important;
  border-radius: 30px;
  overflow: hidden;
}

.progress-fill {
  display: block !important;
  min-height: 14px;
  background: linear-gradient(90deg, #ff9b50, #ff7028) !important;
  border-radius: 30px;
}

.category-track {
  display: block !important;
  width: 100% !important;
  height: 9px !important;
  min-height: 9px;
  background: #30394a !important;
  border-radius: 20px;
  overflow: hidden;
}

.category-fill {
  display: block !important;
  min-height: 9px;
  background: linear-gradient(90deg, #ff9b50, #ff7028) !important;
  border-radius: 20px;
}
