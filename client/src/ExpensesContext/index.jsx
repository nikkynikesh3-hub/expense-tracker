import React from "react";

const ExpensesContext = React.createContext({
  expensesList: [],
  handleNewExpense: () => {},
  handleDeleteExpense: () => {},
});

export default ExpensesContext;
