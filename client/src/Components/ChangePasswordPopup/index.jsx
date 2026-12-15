import { useState } from "react";
import Popup from "reactjs-popup";
import { MdClose, MdCheckCircle } from "react-icons/md";
import api from "../../api";
import "./index.css";

const MIN_PASSWORD_LENGTH = 6;

const ChangePasswordPopup = ({ defaultEmail = "", onSuccess }) => {
  const [form, setForm] = useState({
    email: defaultEmail,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [changed, setChanged] = useState(false);
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setForm({
      email: defaultEmail,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setError("");
    setChanged(false);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.email.trim() ||
      !form.currentPassword ||
      !form.newPassword ||
      !form.confirmPassword
    ) {
      setError("All fields are required");
      return;
    }
    if (form.newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters`);
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match");
      return;
    }
    if (form.currentPassword === form.newPassword) {
      setError("New password must be different from current password");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await api.put("/auth/change-password", {
        email: form.email.trim(),
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setChanged(true);
      if (onSuccess) {
        onSuccess(res.data?.message || "Password changed successfully");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Popup
      modal
      onOpen={resetForm}
      closeOnDocumentClick={!loading}
      trigger={
        <button type="button" className="cp-text-link">
          Change Password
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
      {(close) =>
        changed ? (
          <div className="cp-card cp-success-card">
            <MdCheckCircle className="cp-success-icon" />
            <h2 className="cp-success-title">Password Changed!</h2>
            <p className="cp-success-text">
              Your password has been updated successfully. You can now log in
              with your new password.
            </p>
            <button type="button" className="cp-save-btn" onClick={close}>
              Back to Login
            </button>
          </div>
        ) : (
          <form className="cp-card" onSubmit={handleSubmit}>
            <div className="cp-header">
              <h2 className="cp-title">Change password</h2>
              <button
                type="button"
                className="cp-close-btn"
                aria-label="Close"
                onClick={close}
                disabled={loading}
              >
                <MdClose />
              </button>
            </div>

            <div className="cp-field">
              <label className="cp-label" htmlFor="cpEmail">
                Email Address
              </label>
              <input
                id="cpEmail"
                name="email"
                type="email"
                className="cp-input"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                disabled={loading}
              />
            </div>

            <div className="cp-field">
              <label className="cp-label" htmlFor="cpCurrentPassword">
                Current Password
              </label>
              <input
                id="cpCurrentPassword"
                name="currentPassword"
                type="password"
                className="cp-input"
                placeholder="Enter current password"
                value={form.currentPassword}
                onChange={handleChange}
                autoComplete="current-password"
                disabled={loading}
              />
            </div>

            <div className="cp-field">
              <label className="cp-label" htmlFor="cpNewPassword">
                New Password
              </label>
              <input
                id="cpNewPassword"
                name="newPassword"
                type="password"
                className="cp-input"
                placeholder="At least 6 characters"
                value={form.newPassword}
                onChange={handleChange}
                autoComplete="new-password"
                disabled={loading}
              />
            </div>

            <div className="cp-field">
              <label className="cp-label" htmlFor="cpConfirmPassword">
                Confirm New Password
              </label>
              <input
                id="cpConfirmPassword"
                name="confirmPassword"
                type="password"
                className="cp-input"
                placeholder="Re-enter new password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                disabled={loading}
              />
            </div>

            {error && <p className="cp-error">{error}</p>}

            <div className="cp-actions">
              <button
                type="button"
                className="cp-cancel-btn"
                onClick={close}
                disabled={loading}
              >
                Cancel
              </button>
              <button type="submit" className="cp-save-btn" disabled={loading}>
                {loading ? "Updating..." : "Update password"}
              </button>
            </div>
          </form>
        )
      }
    </Popup>
  );
};

export default ChangePasswordPopup;
