import { useState, useEffect } from "react";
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
  return token ? children : <Navigate to="/login" />;
}

const App = () => {
  const [expensesList, handleExpenses] = useState([]);

  useEffect(() => {
    getAllExpenses();
  }, []);

  const getAllExpenses = async () => {
    try {
      const response = await api.get("/expenses");
      console.log("API RESPONSE", response.data);
      const dataExpenses = response.data.map((each) => ({
        _id: each._id,
        title: each.title,
        category: each.category,
        amount: each.amount,
        date: each.date,
      }));
      console.log("Mapped expenses", dataExpenses);
      console.log("Context Expenses", expensesList);
      handleExpenses(dataExpenses);
    } catch (e) {
      console.log("Error Occured", e.message);
    }
  };

  const handleNewExpense = (newExpense) => {
    handleExpenses((prev) => [...prev, newExpense]);
  };

  const handleDeleteExpense = async (id) => {
    try {
      const response = await api.delete(`/expenses/${id}`);
      console.log(response);
      getAllExpenses();
    } catch (e) {
      console.log(e.message);
    }
  };

  return (
    <ExpensesContext.Provider
      value={{
        expensesList,
        handleNewExpense,
        handleDeleteExpense,
        getAllExpenses,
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
      </Routes>
    </ExpensesContext.Provider>
  );
};

export default App;
