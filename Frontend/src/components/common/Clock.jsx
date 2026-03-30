import React from "react";
import { Clock } from "lucide-react";

const ClockDisplay = React.memo(() => {
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        color: "var(--sidebar-foreground)",
        fontSize: "0.9rem",
        fontWeight: "600",
      }}
    >
      <Clock size={16} />
      UTC {formatTime(currentTime)}
    </div>
  );
});

export default ClockDisplay;
