import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import Button from './Button.jsx';

const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const dismiss = useCallback(() => { clearTimeout(timer.current); setToast(null); }, []);
  const show = useCallback((t) => {
    clearTimeout(timer.current);
    setToast({ type: 'success', duration: 5000, ...t, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), t.duration || 5000);
  }, []);
  const icon = toast && (toast.type === 'error' ? 'alert' : 'checkCircle');
  return (
    <ToastCtx.Provider value={{ show, dismiss }}>
      {children}
      <div className="toast-host" aria-live={toast && toast.type === 'error' ? 'assertive' : 'polite'}>
        {toast && (
          <div className={`toast toast-${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
            <Icon name={icon} size={22} />
            <span className="toast-msg">{toast.message}</span>
            {toast.actionLabel && (
              <Button variant="text" onClick={() => { toast.onAction && toast.onAction(); dismiss(); }}>{toast.actionLabel}</Button>
            )}
          </div>
        )}
      </div>
    </ToastCtx.Provider>
  );
}
