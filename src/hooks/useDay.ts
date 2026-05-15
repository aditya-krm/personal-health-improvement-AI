import { useMemo } from "react";
import { useAppContext } from "../context/AppContext";

export function useDay() {
    const { state } = useAppContext();
    const { date, streak } = state.day;

    const formatted = useMemo(() => {
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December",
        ];

        const dayName = days[date.getDay()];
        const monthName = months[date.getMonth()];
        const dayOfMonth = date.getDate();

        return `Today: ${dayName}, ${monthName} ${dayOfMonth}`;
    }, [date]);

    return {
        formatted,
        streak,
    };
}
