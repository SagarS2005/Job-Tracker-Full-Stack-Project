import api from './axios';

export const applyToJob = (jobId, coverLetter) =>
  api.post(`/application/apply/${jobId}`, { coverLetter });

export const getAllApplications = (params = {}) =>
  api.get('/application/getAllApplications', { params });

export const getApplication = (applicationId) =>
  api.get(`/application/getApplication/${applicationId}`);

export const withdrawApplication = (applicationId) =>
  api.patch(`/application/withdrawApplication/${applicationId}`);

export const deleteApplication = (applicationId) =>
  api.delete(`/application/deleteApplication/${applicationId}`);

export const getJobApplications = (jobId) =>
  api.get(`/application/getJobApplications/${jobId}`);

export const updateApplicationStatus = (jobId, applicationId, status) =>
  api.patch(`/application/updateStatus/${jobId}/${applicationId}`, { status });

export const rejectApplication = (jobId, applicationId) =>
  api.patch(`/application/reject/${jobId}/${applicationId}`);
