import { Link, useLocation } from "react-router-dom";
import { AiOutlineHome, AiFillHome } from "react-icons/ai";
import { BsFileBarGraph, BsFileBarGraphFill } from "react-icons/bs";
import LogoutPopup from "../LogoutPopup";

import "./index.css";

const Navbar = () => {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const isReports = location.pathname === "/reports";

  return (
    <nav className="nav-container">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          Expense<span className="nav-brand-span">Tracker</span>
        </Link>

        <div className="nav-links">
          <Link className={`nav-link ${isHome ? "active-link" : ""}`} to="/">
            {isHome ? (
              <AiFillHome className="nav-icon" />
            ) : (
              <AiOutlineHome className="nav-icon" />
            )}
            <p className="nav-link-text">Home</p>
          </Link>
          <Link
            className={`nav-link ${isReports ? "active-link" : ""}`}
            to="/reports"
          >
            {isReports ? (
              <BsFileBarGraphFill className="nav-icon" />
            ) : (
              <BsFileBarGraph className="nav-icon" />
            )}
            <p className="nav-link-text">Reports</p>
          </Link>
        </div>

        <div className="nav-logout-wrap">
          <LogoutPopup triggerClassName="nav-logout-btn" triggerLabel="Log Out" />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
