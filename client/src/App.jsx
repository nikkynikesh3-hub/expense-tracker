import { useState, useEffect, useCallback } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import RegisterPage from "./Components/RegisterPage";
import LoginPage from "./Components/LoginPage";
import Home from "./Components/Home";
import ReportsPage from "./Components/ReportsPage";
import ExpensesContext from "./ExpensesContext";
import AllExpensesPage from "./Components/AllExpensesPage";
import api from "./api";

// Only logged-in users (with a token) can open the dashboard
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

const App = () => {
  const [expensesList, setExpensesList] = useState([]);

  const getAllExpenses = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const response = await api.get("/expenses");

      const dataExpenses = response.data.map((each) => ({
        _id: each._id,
        title: each.title,
        category: each.category,
        amount: each.amount,
        date: each.date,
      }));
      setExpensesList(dataExpenses);
    } catch {
      // Auth/network errors are handled by the interceptor or page state
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const token = localStorage.getItem("token");
    if (!token) return;

    api
      .get("/expenses")
      .then((response) => {
        if (ignore) return;
        const dataExpenses = response.data.map((each) => ({
          _id: each._id,
          title: each.title,
          category: each.category,
          amount: each.amount,
          date: each.date,
        }));
        setExpensesList(dataExpenses);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  const handleNewExpense = (newExpense) => {
    setExpensesList((prev) => [...prev, newExpense]);
  };

  const handleDeleteExpense = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      await getAllExpenses();
    } catch {
      // Request failure handled safely without breaking the UI
    }
  };

  const clearExpenses = useCallback(() => {
    setExpensesList([]);
  }, []);

  return (
    <ExpensesContext.Provider
      value={{
        expensesList,
        handleNewExpense,
        handleDeleteExpense,
        getAllExpenses,
        clearExpenses,
      }}
    >
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expenses"
          element={
            <ProtectedRoute>
              <AllExpensesPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ExpensesContext.Provider>
  );
};

export default App;
