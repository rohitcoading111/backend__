import { createAsyncThunk } from "@reduxjs/toolkit";

import {
  createInterviewCategory,
  createInterviewQuestion,
  deleteInterviewQuestion,
  getInterviewCategories,
  getInterviewQuestions,
} from "../services/interviewPrepAdminService.js";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export const fetchInterviewQuestionCategories = createAsyncThunk(
  "interviewQuestionAdmin/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getInterviewCategories();
      return response?.categories || [];
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not load categories."),
      );
    }
  },
);

export const addInterviewCategory = createAsyncThunk(
  "interviewQuestionAdmin/addCategory",
  async (category, { rejectWithValue }) => {
    try {
      const response = await createInterviewCategory(category);
      return response?.category;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not create the category."),
      );
    }
  },
);

export const fetchInterviewQuestions = createAsyncThunk(
  "interviewQuestionAdmin/fetchQuestions",
  async ({ page, limit, categoryId }, { rejectWithValue }) => {
    try {
      const response = await getInterviewQuestions({
        page,
        limit,
        categoryId,
      });
      return {
        questions: response?.questions || [],
        pagination: response?.pagination || {},
      };
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not load questions."),
      );
    }
  },
);

export const addInterviewQuestion = createAsyncThunk(
  "interviewQuestionAdmin/addQuestion",
  async (question, { rejectWithValue }) => {
    try {
      return await createInterviewQuestion(question);
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not save the question."),
      );
    }
  },
);

export const removeInterviewQuestion = createAsyncThunk(
  "interviewQuestionAdmin/removeQuestion",
  async (questionId, { rejectWithValue }) => {
    try {
      await deleteInterviewQuestion(questionId);
      return questionId;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, "Could not delete the question."),
      );
    }
  },
);
