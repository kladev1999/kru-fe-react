import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api", // เปลี่ยนตามหลังบ้านจริง
  timeout: 10000, // ป้องกัน request ค้าง
});

// --- Request Interceptor ---
api.interceptors.request.use(
  (config) => {
    const isAuthApi = ["/users/register", "/users/login"].some((path) =>
      config.url?.includes(path)
    );
    if (!isAuthApi) {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Response Interceptor ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // ตัวอย่าง: ดัก 401, 403, 500 เพื่อจัดการ error รวม
    if (error.response) {
      if (error.response.status === 401) {
        localStorage.removeItem("token");
        // ถ้ายังไม่ใช่หน้าล็อกอิน ค่อย alert
        if (window.location.pathname !== "/signin") {
          alert("กรุณาเข้าสู่ระบบใหม่");
          window.location.href = "/signin";
        }
      }

      if (error.response.status === 403) {
        alert("คุณไม่มีสิทธิ์เข้าถึง");
      }
      if (error.response.status === 500) {
        alert("เกิดข้อผิดพลาดที่เซิร์ฟเวอร์");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
