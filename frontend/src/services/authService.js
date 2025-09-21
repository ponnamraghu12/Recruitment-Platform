import api from "./api";

const authService = {
  async login(email, password) {
    const response = await api.post("/auth/login", { email, password });
    if (response.data?.token) {
      localStorage.setItem("token", response.data.token);
    }
    return response.data;
  },

  async register(userData) {
    const response = await api.post("/auth/register", userData);
    if (response.data?.token) {
      localStorage.setItem("token", response.data.token);
    }
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get("/auth/me");
    return response.data;
  },

  async refreshToken() {
    const response = await api.post("/auth/refresh");
    if (response.data?.token) {
      localStorage.setItem("token", response.data.token);
    }
    return response.data;
  },

  logout() {
    localStorage.removeItem("token");
  },
};

export default authService;
