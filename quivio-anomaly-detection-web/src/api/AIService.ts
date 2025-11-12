import axios from 'axios';

const API_URL = 'http://10.110.98.4:8002/analyze?city=Milwaukee&state=Wisconsin&anomaly=20%25%20drop%20in%20car%20wash%20count%20weekly'; // your backend API

// GET all triggers
export const getRCAInsights = async () => {
  const res = await axios.get(API_URL);
  return res.data;
};
