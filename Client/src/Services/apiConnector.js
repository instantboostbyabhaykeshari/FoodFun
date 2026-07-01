import axios from "axios";

export const axiosInstance = axios.create({
  withCredentials: true,
});

export default function apiConnector(method, url, bodyData, headers = {}) {
  const token = localStorage.getItem("token")
    ? JSON.parse(localStorage.getItem("token"))
    : null;

  const authHeaders = token
    ? { Authorization: `Bearer ${token}`, ...headers }
    : headers;

  return axiosInstance({
    method,
    url,
    data: bodyData ?? null,
    headers: authHeaders,
  });
}
