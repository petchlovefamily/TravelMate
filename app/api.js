import axios from 'axios';

// เปลี่ยนเป็น IP จริงของเครื่องที่รัน XAMPP
const API_BASE_URL = "http://192.168.1.101/api/";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// กำหนด API Endpoint ให้ใช้ง่ายขึ้น
export const getUser = (userId) => api.get(`getUser.php?id=${userId}`);
export const updateUser = (data) => api.post("updateProfile.php", data);
export const getUserPosts = (userId) => api.get(`getUserPosts.php?id=${userId}`);

export default api;
