import { useState, useContext, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import Popup from "reactjs-popup";
import { MdOutlineDelete } from "react-icons/md";
import ExpensesContext from "../../ExpensesContext";
import Navbar from "../Navbar";
import EditExpensePopup from "../EditExpensePopup";
import LogoutPopup from "../LogoutPopup";
import DeleteToast from "../DeleteToast";
import api from "../../api";
import "./index.css";

// The empty form, kept outside the component so it is created only once
const EMPTY_FORM = { title: "", category: "Food", amount: "" };

const Home = () => {
  const { expensesList, getAllExpenses } = useContext(ExpensesContext);

  // ---------- State ----------
  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [addError, setAddError] = useState(""); // an empty text means: no error
  const [loading, setLoading] = useState(false);

  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleteNotice, setDeleteNotice] = useState(null);
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const showNotice = (text) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setDeleteNotice({ id: Date.now(), text });
    noticeTimerRef.current = setTimeout(() => {
      setDeleteNotice(null);
    }, 2800);
  };

  // ---------- Total spent ----------
  // (expensesList || []) avoids an error while the list is still loading
  const allExpenses = expensesList || [];
  const totalSpent = allExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  );

  // ---------- Handlers ----------
  // Runs on every key press: updates the field whose "name" matches
  const handleAddForm = (e) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  // Runs when the user clicks "Add expense"
  const handleAddExpenses = async (e) => {
    e.preventDefault(); // stop the page from reloading

    // Check the values before calling the backend
    if (!addForm.title.trim()) {
      setAddError("Title is required");
      return;
    }
    const numericAmount = Number(addForm.amount);
    if (!addForm.amount || Number.isNaN(numericAmount) || numericAmount < 0.01) {
      setAddError("Amount must be at least 0.01");
      return;
    }

    setAddError("");
    setLoading(true);

    try {
      await api.post("/expenses", {
        ...addForm,
        title: addForm.title.trim(),
        amount: Number(addForm.amount), // inputs give text, so turn it into a number
      });
      await getAllExpenses(); // reload the list
      setAddForm(EMPTY_FORM); // clear the form ONLY after it worked
    } catch (error) {
      // Show the friendly message from the backend, if there is one
      setAddError(
        error.response?.data?.message || "Something went wrong. Try again.",
      );
    } finally {
      setLoading(false); // the button works again
    }
  };

  const askToDelete = (expense) => {
    setDeleteError("");
    setExpenseToDelete(expense);
  };

  const closeDeleteConfirm = () => {
    if (!deleting) setExpenseToDelete(null);
  };

  const confirmDelete = async () => {
    if (!expenseToDelete) return;
    const deletedTitle = expenseToDelete.title;
    setDeleting(true);
    setDeleteError("");

    try {
      await api.delete(`/expenses/${expenseToDelete._id}`);
      await getAllExpenses();
      setExpenseToDelete(null);
      showNotice(`${deletedTitle} deleted`);
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || "Could not delete. Try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="home-main-bg">
      <Navbar />
      <DeleteToast notice={deleteNotice} />

      <div className="hm-sub-main-contaier">
        {/* ----- Mobile Header ----- */}
        <div className="hm-title-lgtbtn-card">
          <h1 className="hm-title">
            Expense<span className="hm-span-title">Tracker</span>
          </h1>
          <LogoutPopup triggerClassName="hm-lgt-btn" triggerLabel="Log Out" />
        </div>

        <div className="hm-content-grid">
          {/* ----- Left column: Total + Add expense ----- */}
          <div className="hm-left-col">
            {/* ----- Total spent ----- */}
            <div className="total-card">
              <p className="total-label">Total spent</p>
              <h2 className="total-amount">
                ₹{totalSpent.toLocaleString("en-IN")}
              </h2>
              <p className="total-count">
                {allExpenses.length}{" "}
                {allExpenses.length === 1 ? "expense" : "expenses"} in total
              </p>
            </div>

            {/* ----- Add expense form ----- */}
            <form className="add-expense-card" onSubmit={handleAddExpenses}>
              <h2 className="add-expense-title">Add expense</h2>

              <div className="add-field">
                <label className="add-label" htmlFor="expenseTitle">
                  Title
                </label>
                <input
                  id="expenseTitle"
                  name="title"
                  type="text"
                  value={addForm.title}
                  onChange={handleAddForm}
                  className="add-input"
                  placeholder="e.g. Lunch"
                />
              </div>

              <div className="add-row">
                <div className="add-field">
                  <label className="add-label" htmlFor="expenseAmount">
                    Amount
                  </label>
                  <input
                    id="expenseAmount"
                    name="amount"
                    type="number"
                    value={addForm.amount}
                    onChange={handleAddForm}
                    className="add-input"
                    placeholder="₹ 0"
                  />
                </div>

                <div className="add-field">
                  <label className="add-label" htmlFor="expenseCategory">
                    Category
                  </label>
                  <select
                    id="expenseCategory"
                    name="category"
                    value={addForm.category}
                    onChange={handleAddForm}
                    className="add-select"
                  >
                    <option value="Food">Food</option>
                    <option value="Travel">Travel</option>
                    <option value="Bills">Bills</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Health">Health</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {addError && <p className="error-msg">{addError}</p>}

              <button type="submit" className="add-button" disabled={loading}>
                {loading ? "Adding..." : "Add expense"}
              </button>
            </form>
          </div>

          {/* ----- Right column: Recent expenses (the newest 4) ----- */}
          <section className="recent-section">
            <div className="recent-card">
              <h2 className="recent-heading">Recent expenses</h2>

              <ul className="recent-list">
                {allExpenses.slice(0, 4).map((expense) => (
                  <li className="recent-row" key={expense._id}>
                    <div className="recent-info">
                      <p className="recent-title">{expense.title}</p>
                      <p className="recent-meta">
                        <span
                          className={`cat-dot cat-${expense.category?.toLowerCase()}`}
                        ></span>
                        {expense.category} ·{" "}
                        {new Date(expense.date).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </p>
                    </div>

                    <p className="recent-amount">₹{expense.amount}</p>

                    <EditExpensePopup
                      expense={expense}
                      onUpdated={(title) =>
                        showNotice(`${title} changes updated`)
                      }
                    />

                    <button
                      type="button"
                      className="recent-icon-btn recent-delete"
                      aria-label="Delete expense"
                      onClick={() => askToDelete(expense)}
                    >
                      <MdOutlineDelete />
                    </button>
                  </li>
                ))}

                <li className="recent-view-all-row">
                  <Link to="/expenses" className="recent-view-all">
                    View all expenses
                  </Link>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </div>

      <Popup
        open={Boolean(expenseToDelete)}
        modal
        onClose={closeDeleteConfirm}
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
        <div className="hm-confirm-card">
          <h2 className="hm-confirm-title">
            Delete &ldquo;{expenseToDelete?.title}&rdquo;?
          </h2>
          <p className="hm-confirm-text">
            This expense (₹{expenseToDelete?.amount}) will be permanently
            removed. Your reports will update accordingly.
          </p>

          {deleteError && <p className="hm-confirm-error">{deleteError}</p>}

          <div className="hm-confirm-actions">
            <button
              type="button"
              className="hm-confirm-cancel"
              onClick={closeDeleteConfirm}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="hm-confirm-delete"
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

export default Home;
