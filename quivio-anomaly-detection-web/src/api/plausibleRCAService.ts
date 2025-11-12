import axios from 'axios';

const API_URL = import.meta.env.VITE_NODE_API_URL 

export const addPlauisbleRCA = async (plausibleRCA) => {
  const res = await axios.post(`${API_URL}/plausibleRCA/add`, plausibleRCA);
  return res.data;
};


export const getPlausibleRCA = async () => {
    const res = await axios.get(`${API_URL}/plausibleRCA`);
    return res.data;
};


export const editPlausibleRCA = async (id, plausibleRCA) => {
    const res = await axios.patch(`${API_URL}/plausibleRCA/${id}`, plausibleRCA);
    return res.data;
};

export const  deletePlausibleRCA = async (id) => {
    const res = await axios.delete(`${API_URL}/plausibleRCA/${id}`);
    return res.data;
};
