/**
 * API SERVICE
 * 
 * Обёртка для axios с базовой конфигурацией
 */

import api from '../utils/axios';

// Экспортируем настроенный экземпляр axios как apiClient
const apiClient = api;

export async function uploadMedia(type, file) {
  const form = new FormData();
  form.append('file', file);
  const res = await apiClient.post(`/system/upload/${type}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
}

export default apiClient;
