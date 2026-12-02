import { createSlice } from "@reduxjs/toolkit";

import {
  addInterviewCategory,
  addInterviewQuestion,
  fetchInterviewQuestionCategories,
  fetchInterviewQuestions,
  removeInterviewQuestion,
} from "../thunks/interviewQuestionAdminThunks.js";

const initialState = {
  categories: [],
  categoriesLoading: true,
  categoriesError: "",
  questions: [],
  questionsLoading: true,
  questionsError: "",
  pagination: { totalPages: 1 },
  deletingQuestionId: "",
  questionSaving: false,
  questionSaveError: "",
  questionSaveSuccess: "",
};

const interviewQuestionAdminSlice = createSlice({
  name: "interviewQuestionAdmin",
  initialState,
  reducers: {
    clearInterviewQuestionFeedback: (state) => {
      state.questionSaveError = "";
      state.questionSaveSuccess = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInterviewQuestionCategories.pending, (state) => {
        state.categoriesLoading = true;
        state.categoriesError = "";
      })
      .addCase(fetchInterviewQuestionCategories.fulfilled, (state, action) => {
        state.categoriesLoading = false;
        state.categories = action.payload;
      })
      .addCase(fetchInterviewQuestionCategories.rejected, (state, action) => {
        state.categoriesLoading = false;
        state.categoriesError = action.payload || "Could not load categories.";
      })
      .addCase(addInterviewCategory.fulfilled, (state, action) => {
        const category = action.payload;
        if (
          category &&
          !state.categories.some((existing) => existing._id === category._id)
        ) {
          state.categories.push(category);
        }
      })
      .addCase(fetchInterviewQuestions.pending, (state) => {
        state.questionsLoading = true;
        state.questionsError = "";
      })
      .addCase(fetchInterviewQuestions.fulfilled, (state, action) => {
        state.questionsLoading = false;
        state.questions = action.payload.questions;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchInterviewQuestions.rejected, (state, action) => {
        state.questionsLoading = false;
        state.questionsError = action.payload || "Could not load questions.";
      })
      .addCase(addInterviewQuestion.pending, (state) => {
        state.questionSaving = true;
        state.questionSaveError = "";
        state.questionSaveSuccess = "";
      })
      .addCase(addInterviewQuestion.fulfilled, (state) => {
        state.questionSaving = false;
        state.questionSaveSuccess = "Interview question added.";
      })
      .addCase(addInterviewQuestion.rejected, (state, action) => {
        state.questionSaving = false;
        state.questionSaveError =
          action.payload || "Could not save the question.";
      })
      .addCase(removeInterviewQuestion.pending, (state, action) => {
        state.deletingQuestionId = action.meta.arg;
        state.questionsError = "";
      })
      .addCase(removeInterviewQuestion.fulfilled, (state) => {
        state.deletingQuestionId = "";
      })
      .addCase(removeInterviewQuestion.rejected, (state, action) => {
        state.deletingQuestionId = "";
        state.questionsError =
          action.payload || "Could not delete the question.";
      });
  },
});

export const { clearInterviewQuestionFeedback } =
  interviewQuestionAdminSlice.actions;
export default interviewQuestionAdminSlice.reducer;
