

const budgetInput = document.getElementById("budget");
const saveBudgetBtn = document.getElementById("save-budget");
const expenseForm = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");
const totalSpent = document.getElementById("total-spent");
const remaining = document.getElementById("remaining");
const clearAllBtn = document.getElementById("clear-all");
const formMessage = document.getElementById("form-message");

let budget = Number(localStorage.getItem("studentBudget")) || 0;
let expenses = JSON.parse(localStorage.getItem("studentExpenses")) || [];

budgetInput.value = budget || "";

function saveData() {
  localStorage.setItem("studentBudget", budget);
  localStorage.setItem("studentExpenses", JSON.stringify(expenses));
}

function formatMoney(amount) {
  return "Rs. " + amount.toLocaleString("en-IN");
}

function updateSummary() {
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const balance = budget - total;

  totalSpent.textContent = formatMoney(total);
  remaining.textContent = formatMoney(balance);

  remaining.style.color = balance < 0 ? "#ff7777" : "#ff7a32";
}

function displayExpenses() {
  expenseList.innerHTML = "";

  if (expenses.length === 0) {
    expenseList.innerHTML =
      '<p class="empty">No expenses yet. Add your first record!</p>';
    updateSummary();
    return;
  }

  expenses
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((expense) => {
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
        expenses = expenses.filter((entry) => entry.id !== expense.id);
        saveData();
        displayExpenses();
      });

      right.append(amount, deleteButton);
      item.append(info, right);
      expenseList.appendChild(item);
    });

  updateSummary();
}

saveBudgetBtn.addEventListener("click", () => {
  const value = Number(budgetInput.value);

  if (!Number.isFinite(value) || value < 0) {
    alert("Please enter a valid budget.");
    return;
  }

  budget = value;
  saveData();
  updateSummary();
  alert("Monthly budget saved!");
});

expenseForm.addEventListener("submit", (event) => {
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
