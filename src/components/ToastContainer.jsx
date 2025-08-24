import { useContext } from "react";
import { ToastContext } from "./ToastContext";

export default function ToastContainer() {
  const { toasts } = useContext(ToastContext);

  return (
    <div className="fixed top-5 right-5 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`px-4 py-2 rounded-lg shadow text-white ${
            toast.type === "error"
              ? "bg-red-500"
              : toast.type === "success"
              ? "bg-green-500"
              : "bg-gray-700"
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
