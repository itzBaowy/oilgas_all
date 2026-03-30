export const formatName = (name) => {
  if (!name) return "";

  const words = name.trim().split(/\s+/);

  if (words.length < 2) {
    return words[0][0].toUpperCase();
  }

  const lastTwo = words.slice(-2);

  return lastTwo.map((word) => word[0].toUpperCase()).join("");
};

export const formatJobTitle = (title) => {
  if (!title) return "";
  
  // Chuyển từ "VIEW_SENSOR" thành "View Sensor"
  return title
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};
