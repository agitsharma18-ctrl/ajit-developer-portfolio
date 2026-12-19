
const budgetInput = document.getElementById("budget");
const saveBudgetBtn = document.getElementById("save-budget");
const expenseForm = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");
const totalSpent = document.getElementById("total-spent");
const remaining = document.getElementById("remaining");
const clearAllBtn = document.getElementById("clear-all");
const formMessage = document.getElementById("form-message");
const monthFilter = document.getElementById("month-filter");

const categories = ["Food", "Transport", "Study", "Personal", "Other"];

const now = new Date();
const currentMonth =
  now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");

let expenses = JSON.parse(localStorage.getItem("studentExpenses") || "[]");
let budgets = JSON.parse(localStorage.getItem("studentBudgets") || "{}");

if (!budgets[currentMonth]) {
  const oldBudget = Number(localStorage.getItem("studentBudget")) || 0;
  if (oldBudget > 0) budgets[currentMonth] = oldBudget;
}

monthFilter.value = currentMonth;

function selectedMonth() {
  return monthFilter.value || currentMonth;
}

function getMonthlyExpenses() {
  return expenses.filter(item =>
    String(item.date || "").startsWith(selectedMonth())
  );
}

function getMonthlyBudget() {
  return Number(budgets[selectedMonth()]) || 0;
}

function saveData() {
  localStorage.setItem("studentExpenses", JSON.stringify(expenses));
  localStorage.setItem("studentBudgets", JSON.stringify(budgets));
  localStorage.setItem("studentBudget", String(getMonthlyBudget()));
}

function formatMoney(amount) {
  return "Rs. " + Number(amount).toLocaleString("en-IN");
}

function updateDashboard() {
  const monthlyExpenses = getMonthlyExpenses();
  const budget = getMonthlyBudget();

  const total = monthlyExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const balance = budget - total;
  const percentage = budget > 0 ? (total / budget) * 100 : 0;

  totalSpent.textContent = formatMoney(total);
  remaining.textContent = formatMoney(balance);
  remaining.style.color = balance < 0 ? "#ff656d" : "#35d49a";

  document.getElementById("budget-percent").textContent =
    Math.round(percentage) + "%";

  const progress = document.getElementById("budget-progress");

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
    message.textContent = "Set a budget for this month to start tracking.";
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

  updateAnalytics(monthlyExpenses, total);
  updateChart();
}

function updateAnalytics(monthlyExpenses, total) {
  const container = document.getElementById("category-analytics");
  container.innerHTML = "";

  if (monthlyExpenses.length === 0) {
    container.innerHTML =
      '<p class="empty">No expenses for this month yet.</p>';
    return;
  }

  categories.forEach(category => {
    const amount = monthlyExpenses
      .filter(item =>
        String(item.category || "").trim().toLowerCase() ===
        category.toLowerCase()
      )
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    if (amount <= 0) return;

    const percentage = total > 0 ? amount / total * 100 : 0;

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
    fill.style.width = percentage + "%";

    track.appendChild(fill);

    const amountText = document.createElement("p");
    amountText.className = "category-total";
    amountText.textContent = formatMoney(amount);

    row.append(heading, track, amountText);
    container.appendChild(row);
  });
}

/* SIX-MONTH VERTICAL SPENDING CHART */

function updateChart() {
  const container = document.getElementById("monthly-chart");
  const summary = document.getElementById("chart-summary");

  container.innerHTML = "";

  const [year, month] = selectedMonth().split("-").map(Number);
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(year, month - 1 - i, 1);

    const key = date.getFullYear() + "-" +
      String(date.getMonth() + 1).padStart(2, "0");

    const amount = expenses
      .filter(item => String(item.date || "").startsWith(key))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    months.push({
      key,
      label: date.toLocaleDateString("en", { month: "short" }),
      amount
    });
  }

  const maximum = Math.max(...months.map(item => item.amount), 1);
  const highest = Math.max(...months.map(item => item.amount));

  const chartTotal = months.reduce(
    (sum, item) => sum + item.amount, 0
  );

  months.forEach(item => {
    const column = document.createElement("div");
    column.className = "chart-column";

    if (item.key === selectedMonth()) {
      column.classList.add("selected-month");
    }

    if (item.amount === highest && highest > 0) {
      column.classList.add("highest-month");
    }

    const amount = document.createElement("span");
    amount.className = "chart-amount";

    amount.textContent = item.amount >= 1000
      ? "Rs." + (item.amount / 1000).toFixed(1) + "k"
      : "Rs." + item.amount;

    const track = document.createElement("div");
    track.className = "chart-track";

    const fill = document.createElement("div");
    fill.className = "chart-fill";

    // FIX: Use pixel height so bars display reliably.
    const barHeight = item.amount > 0
      ? Math.max(5, (item.amount / maximum) * 100)
      : 0;

    fill.style.height = barHeight + "px";

    track.appendChild(fill);

    const label = document.createElement("span");
    label.className = "chart-month";
    label.textContent = item.label;

    column.append(amount, track, label);
    container.appendChild(column);
  });

  summary.textContent =
    "6-month spending total: " + formatMoney(chartTotal);
}

function displayExpenses() {
  const monthlyExpenses = getMonthlyExpenses();

  expenseList.innerHTML = "";
  clearAllBtn.textContent = "Clear Month";

  if (monthlyExpenses.length === 0) {
    expenseList.innerHTML =
      '<p class="empty">No expenses for this month yet.</p>';
    updateDashboard();
    return;
  }

  [...monthlyExpenses]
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

function loadSelectedMonth() {
  budgetInput.value = getMonthlyBudget() || "";
  displayExpenses();
}

monthFilter.addEventListener("change", loadSelectedMonth);

saveBudgetBtn.addEventListener("click", () => {
  const value = Number(budgetInput.value);

  if (budgetInput.value.trim() === "" ||
      !Number.isFinite(value) || value < 0) {
    alert("Please enter a valid budget.");
    return;
  }

  budgets[selectedMonth()] = value;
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

  monthFilter.value = date.slice(0, 7);
  saveData();
  loadSelectedMonth();
  expenseForm.reset();

  formMessage.textContent = "Expense added successfully!";
});

clearAllBtn.addEventListener("click", () => {
  const monthlyExpenses = getMonthlyExpenses();

  if (monthlyExpenses.length === 0) return;

  if (confirm("Delete all expenses for this month only?")) {
    expenses = expenses.filter(item =>
      !String(item.date || "").startsWith(selectedMonth())
    );

    saveData();
    displayExpenses();
  }
});

loadSelectedMonth();
