import api from "@/configs/axiosConfig";

export const GetNotifications = (params) => {
  return api.get("/api/notifications", { params });
};
//   {
//     "id": "69875771c83cd3865ba88496",
//     "recipientId": "698419d6b660a58bed6dd8ae",
//     "title": "Information",
//     "message": "This is an informational notification",
//     "type": "INFO",
//     "category": "SYSTEM",
//     "relatedId": null,
//     "link": null,
//     "isRead": false,
//     "readAt": null,
//     "createdBy": "698419d6b660a58bed6dd8ae",
//     "createdAt": "2026-02-07T15:17:05.892Z",
//     "creator": {
//       "id": "698419d6b660a58bed6dd8ae",
//       "fullName": "Administrator",
//       "email": "admin@gmail.com",
//       "avatarCloudId": "public/images/default_avatar"
//     }
//   },

export const CountUnreadNotification = () => {
  return api.get("/api/notifications/unread-count");
};

export const DeleteNotification = ({ notificationId }) => {
  return api.delete(`/api/notifications/${notificationId}`);
};

export const MarkAsRead = (notificationId) => {
  return api.put(`/api/notifications/${notificationId}/read`);
};

export const MarkAllARead = () => {
  return api.put("/api/notifications/read-all");
};

export const SendNotification = (params) => {
  return api.post("/api/notifications/send-by-email", params);
};
