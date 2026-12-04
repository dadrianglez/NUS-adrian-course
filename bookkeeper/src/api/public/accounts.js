import Api from '../../services/api';

export const fetchList = async (filter, fiscalYear) => {
  const params = new URLSearchParams({ fiscalYear });
  Object.entries(filter).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.set(key, value);
  });
  return await Api.get(`/accounts?${params}`);
};

export const fetchItem = async (id) => {
  return await Api.get(`/accounts/${id}`);
};

export const create = async (data, fiscalYear) => {
  return await Api.post(`/accounts?fiscalYear=${fiscalYear}`, data);
};

export const update = async (id, data) => {
  return await Api.put(`/accounts/${id}`, data);
};

export const deleteAccount = async (id) => {
  return await Api.delete(`/accounts/${id}`);
};
