import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import ExpensesContext from "../../ExpensesContext";
import Navbar from "../Navbar";
import "./index.css";

// ---------- Small helpers ----------
// "2026-10-25T00:00:00.000Z" -> "2026-10"
const getMonthKey = (date) => date.slice(0, 7);

// "2026-10" -> "October 2026"
const getMonthLabel = (monthKey) =>
  new Date(`${monthKey}-01`).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

// 1250 -> "₹1,250"
const formatMoney = (amount) => `₹${amount.toLocaleString("en-IN")}`;

const ReportsPage = () => {
  const navigate = useNavigate();
  const { expensesList = [] } = useContext(ExpensesContext);

  // The month the user picked with the arrows ("" means: use the newest month)
  const [pickedMonth, setPickedMonth] = useState("");

  const onLogOut = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // ---------- Step 1: which months have expenses? (newest first) ----------
  const monthOptions = [
    ...new Set(expensesList.map((expense) => getMonthKey(expense.date))),
  ]
    .sort()
    .reverse();

  // The month being shown: the picked one, or the newest one if nothing is picked
  const currentMonth = monthOptions.includes(pickedMonth)
    ? pickedMonth
    : monthOptions[0] || "";

  // Neighbour months for the arrows (undefined means: there is no such month)
  const monthIndex = monthOptions.indexOf(currentMonth);
  const olderMonth = monthOptions[monthIndex + 1];
  const newerMonth = monthIndex > 0 ? monthOptions[monthIndex - 1] : undefined;

  // ---------- Step 2: only the expenses of that month ----------
  const monthExpenses = expensesList.filter(
    (expense) => getMonthKey(expense.date) === currentMonth,
  );
  const monthTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

  // ---------- Step 3: add up the amounts per category ----------
  // Result looks like: { Food: 520, Travel: 300 }
  const totalsByCategory = monthExpenses.reduce((totals, expense) => {
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
    return totals;
  }, {});

  // Turn it into a list and put the biggest category first
  const categoryRows = Object.entries(totalsByCategory)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const topCategory = categoryRows[0];
  const topPercent = topCategory
    ? Math.round((topCategory.amount / monthTotal) * 100)
    : 0;

  return (
    <main className="rep-main-bg">
      <div className="rep-container">
        {/* ----- Header ----- */}
        <div className="rep-header">
          <h1 className="rep-title">Reports</h1>
          <button type="button" className="rep-logout-btn" onClick={onLogOut}>
            Logout
          </button>
        </div>

        {/* ----- Nothing to show yet ----- */}
        {monthOptions.length === 0 ? (
          <p className="rep-empty">
            No expenses yet. Add some on the Home page.
          </p>
        ) : (
          <>
            {/* ----- Month picker with arrows ----- */}
            <div className="rep-card rep-month-card">
              <button
                type="button"
                className="rep-arrow-btn"
                aria-label="Previous month"
                disabled={!olderMonth}
                onClick={() => setPickedMonth(olderMonth)}
              >
                <MdChevronLeft />
              </button>

              <p className="rep-month-label">{getMonthLabel(currentMonth)}</p>

              <button
                type="button"
                className="rep-arrow-btn"
                aria-label="Next month"
                disabled={!newerMonth}
                onClick={() => setPickedMonth(newerMonth)}
              >
                <MdChevronRight />
              </button>
            </div>

            {/* ----- Total of the month ----- */}
            <div className="rep-card">
              <p className="rep-label">Spent this month</p>
              <h2 className="rep-total">{formatMoney(monthTotal)}</h2>
              <p className="rep-label">
                {monthExpenses.length}{" "}
                {monthExpenses.length === 1 ? "expense" : "expenses"}
                {topCategory &&
                  ` · Top category: ${topCategory.category}, ${topPercent}%`}
              </p>
            </div>

            {/* ----- Bars by category ----- */}
            <div className="rep-card">
              <h3 className="rep-chart-title">Spending by category</h3>

              {categoryRows.map((row) => (
                <div className="rep-bar-row" key={row.category}>
                  <span className="rep-bar-name">{row.category}</span>

                  <div className="rep-track">
                    {/* The biggest category fills the whole bar (100%).
                        The others are shown as a share of the biggest one. */}
                    <div
                      className={`rep-fill rep-cat-${row.category.toLowerCase()}`}
                      style={{
                        width: `${(row.amount / topCategory.amount) * 100}%`,
                      }}
                    ></div>
                  </div>

                  <span className="rep-bar-amount">
                    {formatMoney(row.amount)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Navbar />
    </main>
  );
};

export default ReportsPage;
