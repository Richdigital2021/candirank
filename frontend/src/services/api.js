import axios from "axios";
const API = axios.create({ baseURL: "http://localhost:5000/api/applicants" });
export const uploadApplicant = (formData) => API.post("/upload", formData, { headers: { "Content-Type": "multipart/form-data" }});
export const getRankedApplicants = () => API.get("/ranked");
