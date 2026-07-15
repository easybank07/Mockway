import React from "react";
import { useApp } from "../context/AppContext";
import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react";

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div id="toast-container" className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let icon = <Info className="h-5 w-5 text-blue-500" />;
        let borderClass = "border-blue-500";
        let bgClass = "bg-blue-50 dark:bg-blue-950/40";
        let textClass = "text-blue-800 dark:text-blue-200";

        if (toast.type === "success") {
          icon = <CheckCircle className="h-5 w-5 text-emerald-500" />;
          borderClass = "border-emerald-500";
          bgClass = "bg-emerald-50 dark:bg-emerald-950/40";
          textClass = "text-emerald-800 dark:text-emerald-200";
        } else if (toast.type === "error") {
          icon = <XCircle className="h-5 w-5 text-rose-500" />;
          borderClass = "border-rose-500";
          bgClass = "bg-rose-50 dark:bg-rose-950/40";
          textClass = "text-rose-800 dark:text-rose-200";
        } else if (toast.type === "warning") {
          icon = <AlertCircle className="h-5 w-5 text-amber-500" />;
          borderClass = "border-amber-500";
          bgClass = "bg-amber-50 dark:bg-amber-950/40";
          textClass = "text-amber-800 dark:text-amber-200";
        }

        return (
          <div
            key={toast.id}
            id={`toast-${toast.id}`}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border-l-4 shadow-lg transition-all duration-300 transform translate-y-0 opacity-100 ${bgClass} ${borderClass} ${textClass}`}
          >
            <div className="flex-shrink-0 mt-0.5">{icon}</div>
            <div className="flex-1 text-sm font-medium leading-relaxed">{toast.message}</div>
            <button
              onClick={() => removeToast(toast.id)}
              className="flex-shrink-0 hover:bg-black/5 dark:hover:bg-white/10 p-1 rounded-lg transition-colors"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
