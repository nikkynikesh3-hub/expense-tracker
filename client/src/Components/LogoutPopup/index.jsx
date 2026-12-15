import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import Popup from "reactjs-popup";
import { MdClose } from "react-icons/md";
import ExpensesContext from "../../ExpensesContext";
import "./index.css";

const LogoutPopup = ({ triggerClassName = "", triggerLabel = "Log Out" }) => {
  const navigate = useNavigate();
  const { clearExpenses } = useContext(ExpensesContext);

  const handleConfirmLogout = (close) => {
    localStorage.removeItem("token");
    clearExpenses();
    close();
    navigate("/login");
  };

  return (
    <Popup
      modal
      trigger={
        <button type="button" className={triggerClassName}>
          {triggerLabel}
        </button>
      }
      overlayStyle={{ background: "rgba(17, 24, 39, 0.55)" }}
      contentStyle={{
        width: "calc(100% - 32px)",
        maxWidth: "340px",
        padding: "0",
        border: "none",
        borderRadius: "14px",
      }}
    >
      {(close) => (
        <div className="logout-confirm-card">
          <div className="logout-confirm-header">
            <h2 className="logout-confirm-title">Log out?</h2>
            <button
              type="button"
              className="logout-close-btn"
              aria-label="Close"
              onClick={close}
            >
              <MdClose />
            </button>
          </div>
          <p className="logout-confirm-text">
            Are you sure you want to log out of your account?
          </p>
          <div className="logout-confirm-actions">
            <button
              type="button"
              className="logout-cancel-btn"
              onClick={close}
            >
              Cancel
            </button>
            <button
              type="button"
              className="logout-confirm-btn"
              onClick={() => handleConfirmLogout(close)}
            >
              Log Out
            </button>
          </div>
        </div>
      )}
    </Popup>
  );
};

export default LogoutPopup;
