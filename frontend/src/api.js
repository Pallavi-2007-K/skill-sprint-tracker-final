import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api/topics',
});

export const fetchTopics = ({ confidence = 'All', category = 'All', q = '' } = {}) =>
  API.get('/', {
    params: { confidence, category, q },
  });

export const createTopic = (topicData) => API.post('/', topicData);

export const updateTopic = (id, updatedData) => API.put(`/${id}`, updatedData);

export const deleteTopic = (id) => API.delete(`/${id}`);