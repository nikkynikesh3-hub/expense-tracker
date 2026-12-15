import { useState, useContext, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import Popup from "reactjs-popup";
import { MdArrowBack, MdOutlineDelete } from "react-icons/md";
import ExpensesContext from "../../ExpensesContext";
import EditExpensePopup from "../EditExpensePopup";
import Navbar from "../Navbar";
import DeleteToast from "../DeleteToast";
import api from "../../api";
import "./index.css";

// ---------- Fixed lists and small helpers ----------
const CATEGORIES = ["Food", "Travel", "Bills", "Shopping", "Health", "Other"];

const AGE_FILTERS = [
  { id: "last30", label: "Last 30 days" },
  { id: "older30", label: "Older than 30 days" },
  { id: "older90", label: "Older than 90 days" },
];

const DAY_IN_MS = 24 * 60 * 60 * 1000;

// How many days ago was this date?
const getAgeInDays = (date) =>
  (Date.now() - new Date(date).getTime()) / DAY_IN_MS;

// "2026-10-25T00:00:00.000Z" -> "2026-10"
const getMonthKey = (date) => (date ? String(date).slice(0, 7) : "");

// "2026-10" -> "October 2026"
const getMonthLabel = (monthKey) =>
  new Date(`${monthKey}-01`).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

// Date shown on each row, like "25 Oct"
const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });

const AllExpensesPage = () => {
  const { expensesList = [], getAllExpenses } = useContext(ExpensesContext);

  // ---------- State ----------
  // Filters ("" means: no filter)
  const [monthFilter, setMonthFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [ageFilter, setAgeFilter] = useState("");

  // Select mode
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  // The ids waiting in the confirm popup. An empty list means: popup closed.
  const [idsToDelete, setIdsToDelete] = useState([]);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleteNotice, setDeleteNotice] = useState(null);
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const showDeleteNotice = (text) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setDeleteNotice({ id: Date.now(), text });
    noticeTimerRef.current = setTimeout(() => {
      setDeleteNotice(null);
    }, 2800);
  };

  // ---------- Work out what to show ----------
  // Months that exist in the data, newest first (for the month dropdown)
  const monthOptions = [
    ...new Set(expensesList.map((expense) => getMonthKey(expense.date))),
  ]
    .sort()
    .reverse();

  // Apply the three filters
  const visibleExpenses = expensesList.filter((expense) => {
    if (monthFilter && getMonthKey(expense.date) !== monthFilter) return false;
    if (categoryFilter && expense.category !== categoryFilter) return false;

    const age = getAgeInDays(expense.date);
    if (ageFilter === "last30" && age > 30) return false;
    if (ageFilter === "older30" && age <= 30) return false;
    if (ageFilter === "older90" && age <= 90) return false;

    return true;
  });

  // Only count selected expenses that are still visible, so nothing hidden
  // by a filter can be deleted by accident
  const selectedExpenses = visibleExpenses.filter((expense) =>
    selectedIds.includes(expense._id),
  );
  const selectedTotal = selectedExpenses.reduce((sum, e) => sum + e.amount, 0);
  const allVisibleSelected =
    visibleExpenses.length > 0 &&
    selectedExpenses.length === visibleExpenses.length;

  // Total shown in the confirm popup
  const deleteTotal = expensesList
    .filter((expense) => idsToDelete.includes(expense._id))
    .reduce((sum, e) => sum + e.amount, 0);

  // ---------- Select mode handlers ----------
  const startSelecting = () => {
    setSelectedIds([]);
    setIsSelecting(true);
  };

  const cancelSelecting = () => {
    setSelectedIds([]);
    setIsSelecting(false);
  };

  // Tick or untick one row
  const toggleSelect = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((savedId) => savedId !== id)
        : [...previous, id],
    );
  };

  // Tick or untick every visible row
  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleExpenses.map((expense) => expense._id));
    }
  };

  // Click a chip to turn it on, click again to turn it off
  const toggleAgeFilter = (id) => {
    setAgeFilter(ageFilter === id ? "" : id);
  };

  // ---------- Delete handlers ----------
  // Open the confirm popup for these ids (one trash icon, or the selected rows)
  const askToDelete = (ids) => {
    setDeleteError("");
    setIdsToDelete(ids);
  };

  const closeConfirm = () => {
    if (!deleting) setIdsToDelete([]);
  };

  // Runs when the user clicks "Delete" inside the popup
  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError("");

    const deletedLabel =
      idsToDelete.length === 1
        ? `${
            expensesList.find((e) => e._id === idsToDelete[0])?.title ||
            "Expense"
          } deleted`
        : `${idsToDelete.length} expenses deleted`;

    try {
      // DELETE needs its body inside "data" in axios
      await api.delete("/expenses", { data: { ids: idsToDelete } });

      await getAllExpenses(); // reload the list from the backend
      setIdsToDelete([]); // close the popup
      setSelectedIds([]); // clear the ticks
      setIsSelecting(false); // back to normal mode
      showDeleteNotice(deletedLabel);
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || "Could not delete. Try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="all-main-bg">
      <Navbar />
      <DeleteToast notice={deleteNotice} />

      <div className="all-container">
        {/* ----- Header: changes with the mode ----- */}
        <div className="all-header">
          {isSelecting ? (
            <>
              <button
                type="button"
                className="all-ghost-btn"
                onClick={cancelSelecting}
              >
                Cancel
              </button>
              <h1 className="all-title all-title-center">
                {selectedExpenses.length} selected
              </h1>
              <span className="all-header-space"></span>
            </>
          ) : (
            <>
              <Link to="/" className="all-back-btn" aria-label="Back to home">
                <MdArrowBack />
              </Link>
              <h1 className="all-title">All expenses</h1>
              <button
                type="button"
                className="all-ghost-btn"
                onClick={startSelecting}
                disabled={visibleExpenses.length === 0}
              >
                Select
              </button>
            </>
          )}
        </div>

        {/* ----- Month and category dropdowns ----- */}
        <div className="all-filter-row">
          <select
            className="all-select"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
          >
            <option value="">All months</option>
            {monthOptions.map((monthKey) => (
              <option key={monthKey} value={monthKey}>
                {getMonthLabel(monthKey)}
              </option>
            ))}
          </select>

          <select
            className="all-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* ----- Age chips ----- */}
        <div className="all-chips">
          {AGE_FILTERS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              className={`all-chip ${ageFilter === chip.id ? "all-chip-on" : ""}`}
              onClick={() => toggleAgeFilter(chip.id)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* ----- The list ----- */}
        {visibleExpenses.length === 0 ? (
          <p className="all-empty">No expenses found</p>
        ) : (
          <ul className="all-card">
            {visibleExpenses.map((expense) => (
              <li className="all-row" key={expense._id}>
                {/* Checkbox only in select mode */}
                {isSelecting && (
                  <input
                    type="checkbox"
                    className="all-checkbox"
                    checked={selectedIds.includes(expense._id)}
                    onChange={() => toggleSelect(expense._id)}
                    aria-label={`Select ${expense.title}`}
                  />
                )}

                <div className="all-info">
                  <p className="all-row-title">{expense.title}</p>
                  <p className="all-row-meta">
                    <span
                      className={`all-dot all-cat-${expense.category?.toLowerCase()}`}
                    ></span>
                    {expense.category} · {formatDate(expense.date)}
                  </p>
                </div>

                <p className="all-amount">₹{expense.amount}</p>

                {/* Edit and delete icons only in normal mode */}
                {!isSelecting && (
                  <>
                    <EditExpensePopup
                      expense={expense}
                      onUpdated={(title) =>
                        showDeleteNotice(`${title} changes updated`)
                      }
                    />
                    <button
                      type="button"
                      className="all-icon-btn all-delete"
                      aria-label="Delete expense"
                      onClick={() => askToDelete([expense._id])}
                    >
                      <MdOutlineDelete />
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        {/* ----- Select all and the red delete button (select mode only) ----- */}
        {isSelecting && visibleExpenses.length > 0 && (
          <>
            <label className="all-select-all">
              <input
                type="checkbox"
                className="all-checkbox"
                checked={allVisibleSelected}
                onChange={toggleSelectAll}
              />
              Select all {visibleExpenses.length}
            </label>

            <button
              type="button"
              className="all-delete-btn"
              disabled={selectedExpenses.length === 0}
              onClick={() => askToDelete(selectedExpenses.map((e) => e._id))}
            >
              Delete {selectedExpenses.length} selected · ₹{selectedTotal}
            </button>
          </>
        )}
      </div>

      {/* ----- Confirm popup: open whenever there are ids waiting ----- */}
      <Popup
        open={idsToDelete.length > 0}
        modal
        onClose={closeConfirm}
        closeOnDocumentClick={!deleting}
        overlayStyle={{ background: "rgba(17, 24, 39, 0.55)" }}
        contentStyle={{
          width: "calc(100% - 32px)",
          maxWidth: "340px",
          padding: "0",
          border: "none",
          borderRadius: "14px",
        }}
      >
        <div className="all-confirm-card">
          <h2 className="all-confirm-title">
            Delete {idsToDelete.length}{" "}
            {idsToDelete.length === 1 ? "expense" : "expenses"}?
          </h2>
          <p className="all-confirm-text">
            {idsToDelete.length === 1 ? "This expense" : "These expenses"} (₹
            {deleteTotal} in total) will be removed for good. Your reports will
            change.
          </p>

          {deleteError && <p className="all-error">{deleteError}</p>}

          <div className="all-confirm-actions">
            <button
              type="button"
              className="all-cancel-btn"
              onClick={closeConfirm}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="all-confirm-delete-btn"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      </Popup>
    </main>
  );
};

export default AllExpensesPage;
