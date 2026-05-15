import {
    createContext,
    useCallback,
    useContext,
    useRef,
    useState,
    type ReactNode,
} from "react";

// --- Types ---

type ErrorSeverity = "error" | "warning" | "info";

interface AppError {
    id: string;
    message: string;
    severity: ErrorSeverity;
}

interface ErrorContextValue {
    error: AppError | null;
    showError: (message: string, severity?: ErrorSeverity) => void;
    clearError: () => void;
}

// --- Context ---

const ErrorContext = createContext<ErrorContextValue | null>(null);

// --- Provider ---

export function ErrorProvider({ children }: { children: ReactNode }) {
    const [error, setError] = useState<AppError | null>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearError = useCallback(() => {
        setError(null);
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const showError = useCallback(
        (message: string, severity: ErrorSeverity = "error") => {
            // Clear any existing timer
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }

            const id = Date.now().toString(36);
            setError({ id, message, severity });

            // Auto-dismiss after 4 seconds
            timerRef.current = setTimeout(() => {
                setError(null);
                timerRef.current = null;
            }, 4000);
        },
        []
    );

    return (
        <ErrorContext.Provider value={{ error, showError, clearError }}>
            {children}
        </ErrorContext.Provider>
    );
}

// --- Hook ---

export function useError() {
    const context = useContext(ErrorContext);
    if (!context) {
        throw new Error("useError must be used within an ErrorProvider");
    }
    return context;
}
