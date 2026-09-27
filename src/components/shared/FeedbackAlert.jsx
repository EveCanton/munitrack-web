import { Alert } from "react-bootstrap";

const FeedbackAlert = ({ error, success, onClose }) => {
  if (!error && !success) return null;

  return (
    <Alert
      variant={error ? "danger" : "success"}
      dismissible={Boolean(onClose)}
      onClose={onClose}
      role="alert"
    >
      {error?.message || success}
    </Alert>
  );
};

export default FeedbackAlert;
