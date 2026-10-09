import axios from "axios";

/**
 * Shared Axios instance. `withCredentials` ensures the httpOnly auth cookie is
 * sent on same-origin API requests.
 */
export const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error?.response?.data?.message || error?.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);

export default api;
