import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function Timer() {
  const { handleLogout } = useAuth();
  const [timer, setTimer] = useState<number>(300);

  useEffect(() => {
    const id = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          handleLogout();
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, []);
  const m = String(Math.trunc(timer / 60)).padStart(2, "0");
  const s = String(Math.trunc(timer % 60)).padStart(2, "0");

  return (
    <div className="logout-timer">
      <svg
        className="logout-timer__ring"
        viewBox="0 0 36 36"
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="15" className="logout-timer__track" />
        <circle cx="18" cy="18" r="15" className="logout-timer__progress" />
      </svg>
      <div className="logout-timer__text">
        <span className="logout-timer__label">Session ends in</span>
        <span className="timer">
          {m}:{s}
        </span>
      </div>
      <span className="logout-timer__badge">
        <span className="logout-timer__dot" aria-hidden="true" /> Active
      </span>
    </div>
  );
}
