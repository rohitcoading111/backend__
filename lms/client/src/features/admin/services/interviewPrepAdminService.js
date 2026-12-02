import api from "../../../services/api.js";

export const getInterviewCategories = async () => {
  const response = await api.get("/interview/categories");
  return response.data;
};

export const createInterviewCategory = async (category) => {
  const response = await api.post("/interview/categories", category);
  return response.data;
};

export const getInterviewQuestions = async (params) => {
  const response = await api.get("/interview/questions", { params });
  return response.data;
};

export const createInterviewQuestion = async (question) => {
  const response = await api.post("/interview/questions", question);
  return response.data;
};

export const deleteInterviewQuestion = async (questionId) => {
  const response = await api.delete(`/interview/questions/${questionId}`);
  return response.data;
};
