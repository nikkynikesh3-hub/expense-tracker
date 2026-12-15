import { useState, useEffect, useContext } from "react";
import ExpensesContext from "../../ExpensesContext";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../Navbar";
import EditExpensePopup from "../EditExpensePopup";
import { MdOutlineEdit, MdOutlineDelete } from "react-icons/md";
import "./index.css";
import api from "../../api";

const Home = () => {
  const navigate = useNavigate();
  const [addForm, setAddForm] = useState({
    title: "",
    category: "Food",
    amount: 0,
  });
  const {
    expensesList,
    handleNewExpense,
    handleDeleteExpense,
    getAllExpenses,
  } = useContext(ExpensesContext);
  const [addError, addErrorMsg] = useState([""]);
  const [loading, setLoading] = useState(false);

  const onLogOut = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  console.log(expensesList, "here");

  const handleAddForm = (e) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleAddExpenses = async (e) => {
    // This runs when the user clicks "Add Expense"//
    e.preventDefault(); // stop the page from reloading

    // Check 1: does this function run at all?
    console.log("1. Function started");

    // Check 2: what is inside the form right now?
    console.log("2. Form values:", addForm);

    // If any field is empty, show the error and stop here
    if (!addForm.title.trim() || !addForm.category.trim() || !addForm.amount) {
      console.log("3. Stopped: a field is empty");
      addErrorMsg("All the fields are required");
      return; // setLoading was not turned on yet, so nothing gets stuck
    }

    setLoading(true); // show loading only after the check passes

    try {
      const response = await api.post("/expenses", addForm);
      console.log("4. API worked:", response);
      getAllExpenses();
    } catch (error) {
      console.log("5. API error:", error);
      addErrorMsg(error.message);
    } finally {
      setLoading(false);
      setAddForm({
        title: "",
        category: "Food",
        amount: 0,
      }); // always turn loading off, success or error
    }
  };

  return (
    <main className="home-main-bg">
      <div className="hm-sub-main-contaier">
        <div className="hm-title-lgtbtn-card">
          <h1 className="hm-title">
            Expense<span className="hm-span-title">Tracker</span>
          </h1>
          <button type="button" className="hm-lgt-btn" onClick={onLogOut}>
            Log Out
          </button>
        </div>
        <div className="total-card">
          <p className="total-label">Total spent</p>
          <h2 className="total-amount">₹1,250</h2>
          <p className="total-count">12 expenses in total</p>
        </div>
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
                value={addForm.amount}
                onChange={handleAddForm}
                type="number"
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
          {/* type="button" for now, so the page does not reload when clicked */}
          <button type="submit" className="add-button">
            Add expense
          </button>
        </form>
        <section className="recent-section">
          <h2 className="recent-heading">Recent expenses</h2>

          <ul className="recent-card">
            {expensesList?.slice(0, 4).map((expense) => (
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

                <EditExpensePopup expense={expense} />

                <button
                  type="button"
                  className="recent-icon-btn recent-delete"
                  aria-label="Delete expense"
                  onClick={() => handleDeleteExpense(expense._id)}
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
        </section>
      </div>
      <Navbar />
    </main>
  );
};

export default Home;
