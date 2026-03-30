export default function StatusMessage({ msg, type }) {
  const color =
    type === "error" ? "#ff8a80" : type === "warn" ? "#ffcc80" : "#a89ec9";

  return (
    <p className="status-msg" style={{ color }}>
      {msg}
    </p>
  );
}
