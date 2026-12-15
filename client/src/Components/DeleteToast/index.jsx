import { MdCheckCircle } from "react-icons/md";
import "./index.css";

const DeleteToast = ({ notice }) => {
  if (!notice) return null;

  return (
    <div key={notice.id} className="del-toast" role="status" aria-live="polite">
      <MdCheckCircle className="del-toast-icon" />
      <span className="del-toast-text">{notice.text}</span>
    </div>
  );
};

export default DeleteToast;
