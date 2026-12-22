import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:8080";

axios.defaults.baseURL = API_BASE_URL;
axios.defaults.headers.common.Accept = "application/json";

export { axios };
