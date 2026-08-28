import api from './axios';

export const registerRecruiter = (data) =>
  api.post('/recruiter/register', data);

export const loginRecruiter = (data) =>
  api.post('/recruiter/login', data);

export const logoutRecruiter = () =>
  api.post('/recruiter/logout');

export const getCurrentRecruiter = () =>
  api.get('/recruiter/currentUser');

export const updateRecruiterAccount = (data) =>
  api.patch('/recruiter/updateUser', data);
