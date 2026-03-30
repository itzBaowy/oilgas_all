export const generateDeviceId = () => {
  let id = localStorage.getItem("deviceId");
  if (!id) {
    id =
      "device_" +
      Date.now() +
      "_" +
      Math.random().toString(36).substring(2, 15);
    localStorage.setItem("deviceId", id);
  }
  return id;
};
