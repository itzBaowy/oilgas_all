export const GetColorOfTypeOfNotification = (type) => {
  switch (type) {
    case "INFO":
      return "#62A5FF";
    case "SUCCESS":
      return "#60AA68";
    case "WARNING":
      return "#F0CC70";
    case "ERROR":
      return "#CD5945";
    case "SYSTEM":
      return "#9060B1";
    default:
      break;
  }
};
