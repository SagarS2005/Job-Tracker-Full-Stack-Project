import api from './axios';

export const registerStudent = (formData) =>
  api.post('/student/register', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const loginStudent = (data) =>
  api.post('/student/login', data);

export const logoutStudent = () =>
  api.post('/student/logout');

export const getCurrentStudent = () =>
  api.get('/student/currentUser');

export const updateStudentAccount = (data) =>
  api.patch('/student/updateUser', data);

export const updateStudentResume = (formData) =>
  api.patch('/student/updateResume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const getStudentResumeUrl = (studentId) =>
  api.get(studentId ? `/student/resume-url/${studentId}` : '/student/resume-url');
