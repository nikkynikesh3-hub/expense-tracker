import React from "react";

const ExpensesContext = React.createContext({
  expensesList: [],
  handleNewExpense: () => {},
  handleDeleteExpense: () => {},
  getAllExpenses: async () => {},
  clearExpenses: () => {},
});

export default ExpensesContext;
