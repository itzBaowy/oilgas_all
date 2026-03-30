export const formatFullDateTime = (isoString) => {
  // Validate input
  if (!isoString) {
    return new Date().toLocaleString();
  }

  try {
    const date = new Date(isoString);

    // Check if date is valid
    if (isNaN(date.getTime())) {
      console.warn("Invalid date value:", isoString);
      return new Date().toLocaleString();
    }

    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "2-digit",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  } catch (error) {
    console.error("Error formatting date:", error);
    return new Date().toLocaleString();
  }
};
