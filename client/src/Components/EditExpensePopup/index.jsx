import { useState, useContext } from "react";
import Popup from "reactjs-popup";
import { MdOutlineEdit, MdClose } from "react-icons/md";
import ExpensesContext from "../../ExpensesContext";
import api from "../../api";
import "./index.css";

// Turns the date from the backend (2026-10-25T00:00:00.000Z)
// into the text the date input needs (2026-10-25)
const toInputDate = (date) =>
  typeof date === "string" ? date.slice(0, 10) : "";

// Receives the clicked expense as a prop: <EditExpensePopup expense={expense} onUpdated={...} />
const EditExpensePopup = ({ expense, onUpdated }) => {
  const { getAllExpenses } = useContext(ExpensesContext);

  // The values shown in the inputs, started from the clicked expense
  const [form, setForm] = useState({
    title: expense.title,
    amount: expense.amount,
    category: expense.category,
    date: toInputDate(expense.date),
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Runs every time the popup opens: fill the inputs with the saved values again,
  // so changes that were cancelled earlier are not shown
  const resetForm = () => {
    setForm({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      date: toInputDate(expense.date),
    });
    setError("");
  };

  // Runs on every key press: updates the field whose "name" matches
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Runs when the user clicks "Save changes". "close" closes the popup.
  const handleSubmit = async (e, close) => {
    e.preventDefault(); // stop the page from reloading

    // Check the values before calling the backend
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    const numericAmount = Number(form.amount);
    if (!form.amount || Number.isNaN(numericAmount) || numericAmount < 0.01) {
      setError("Amount must be at least 0.01");
      return;
    }
    if (!form.date) {
      setError("Date is required");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const updatedTitle = form.title.trim();
      // Send the changes to the backend (the token is added by api.js)
      await api.put(`/expenses/${expense._id}`, {
        title: updatedTitle,
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
      });

      await getAllExpenses(); // reload the list, so the new values show
      close(); // close the popup
      if (onUpdated) onUpdated(updatedTitle);
    } catch (err) {
      // Show the friendly message from the backend, if there is one
      setError(
        err.response?.data?.message || "Something went wrong. Try again.",
      );
    } finally {
      setLoading(false); // the button works again
    }
  };

  return (
    <Popup
      modal
      onOpen={resetForm}
      trigger={
        <button
          type="button"
          className="recent-icon-btn recent-edit"
          aria-label="Edit expense"
        >
          <MdOutlineEdit />
        </button>
      }
      overlayStyle={{ background: "rgba(17, 24, 39, 0.55)" }}
      contentStyle={{
        width: "calc(100% - 32px)",
        maxWidth: "380px",
        padding: "0",
        border: "none",
        borderRadius: "14px",
      }}
    >
      {(close) => (
        <form className="edit-card" onSubmit={(e) => handleSubmit(e, close)}>
          <div className="edit-header">
            <h2 className="edit-title">Edit expense</h2>
            <button
              type="button"
              className="edit-close-btn"
              aria-label="Close"
              onClick={close}
            >
              <MdClose />
            </button>
          </div>

          <div className="edit-field">
            <label className="edit-label" htmlFor={`editTitle-${expense._id}`}>
              Title
            </label>
            <input
              id={`editTitle-${expense._id}`}
              name="title"
              type="text"
              className="edit-input"
              value={form.title}
              onChange={handleChange}
            />
          </div>

          <div className="edit-row">
            <div className="edit-field">
              <label
                className="edit-label"
                htmlFor={`editAmount-${expense._id}`}
              >
                Amount
              </label>
              <input
                id={`editAmount-${expense._id}`}
                name="amount"
                type="number"
                className="edit-input"
                value={form.amount}
                onChange={handleChange}
              />
            </div>

            <div className="edit-field">
              <label
                className="edit-label"
                htmlFor={`editCategory-${expense._id}`}
              >
                Category
              </label>
              <select
                id={`editCategory-${expense._id}`}
                name="category"
                className="edit-select"
                value={form.category}
                onChange={handleChange}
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

          <div className="edit-field">
            <label className="edit-label" htmlFor={`editDate-${expense._id}`}>
              Date
            </label>
            <input
              id={`editDate-${expense._id}`}
              name="date"
              type="date"
              className="edit-input"
              value={form.date}
              onChange={handleChange}
            />
          </div>

          {/* Shown only when there is an error text */}
          {error && <p className="edit-error">{error}</p>}

          <div className="edit-actions">
            <button type="button" className="edit-cancel-btn" onClick={close}>
              Cancel
            </button>
            <button type="submit" className="edit-save-btn" disabled={loading}>
              {loading ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </Popup>
  );
};

export default EditExpensePopup;
