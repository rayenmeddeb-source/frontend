import axios from "axios";

const API = "http://localhost:3000/rendez-vous";

export const createRdv = (data) => axios.post(API, data);

export const getAllRdv = () => axios.get(API);

export const getClientRdv = (id) => axios.get(`${API}/client/${id}`);

export const getPrestataireRdv = (id) => axios.get(`${API}/prestataire/${id}`);

export const updateRdv = (id, statut) =>
  axios.put(`${API}/${id}`, { statut });