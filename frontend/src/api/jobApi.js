import api from './axios';

export const getAllJobs = (params = {}) =>
  api.get('/jobs/getAllJobs', { params });

export const getJob = (jobId) =>
  api.get(`/jobs/getJob/${jobId}`);

export const postJob = (data) =>
  api.post('/jobs/postJob', data);

export const getMyJobs = () =>
  api.get('/jobs/myJobs');

export const updateJobStatus = (jobId, status) =>
  api.patch(`/jobs/update-status/${jobId}/${status}`);

export const deleteJob = (jobId) =>
  api.delete(`/jobs/delete-job/${jobId}`);
