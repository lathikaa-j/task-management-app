import axios from "axios";

const API = axios.create({
  baseURL: "https://task-management-backend-gjka.onrender.com/api",
});

export default API;