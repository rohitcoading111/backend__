import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addInterviewQuestion } from "../thunks/interviewQuestionAdminThunks.js";
import { clearInterviewQuestionFeedback } from "../store/interviewQuestionAdminSlice.js";

const emptyForm = {
  categoryId: "",
  title: "",
  answer: "",
  difficulty: "BEGINNER",
  tags: "",
  order: "0",
};

const useInterviewQuestionForm = (categories) => {
  const dispatch = useDispatch();
  const { questionSaving, questionSaveError, questionSaveSuccess } =
    useSelector((state) => state.interviewQuestionAdmin);
  const [form, setForm] = useState(emptyForm);
  const [validationError, setValidationError] = useState("");
  const selectedCategoryId = form.categoryId || categories[0]?._id || "";

  const updateFormValue = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setValidationError("");
    dispatch(clearInterviewQuestionFeedback());
  };

  const updateFormField = (event) => {
    const { name, value } = event.target;
    updateFormValue(name, value);
  };

  const updateCategory = (categoryId) => {
    setForm((current) => ({ ...current, categoryId }));
    setValidationError("");
    dispatch(clearInterviewQuestionFeedback());
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setValidationError("");
    dispatch(clearInterviewQuestionFeedback());

    const title = form.title.trim();
    const answer = form.answer.trim();
    const order = Number(form.order);

    if (!selectedCategoryId) {
      setValidationError("Select an active category before saving the question.");
      return;
    }
    if (title.length < 5 || title.length > 300) {
      setValidationError("Question title must be between 5 and 300 characters.");
      return;
    }
    if (answer.length < 10) {
      setValidationError("Answer must be at least 10 characters long.");
      return;
    }
    if (!Number.isInteger(order) || order < 0) {
      setValidationError("Display order must be a non-negative whole number.");
      return;
    }

    const question = {
      categoryId: selectedCategoryId,
      title,
      answer,
      difficulty: form.difficulty,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      order,
    };

    const result = await dispatch(addInterviewQuestion(question));
    if (addInterviewQuestion.fulfilled.match(result)) {
      setForm({ ...emptyForm, categoryId: selectedCategoryId });
    }
  };

  return {
    form,
    selectedCategoryId,
    isSaving: questionSaving,
    error: validationError || questionSaveError,
    notice: questionSaveSuccess,
    updateFormField,
    updateFormValue,
    updateCategory,
    submitForm,
  };
};

export default useInterviewQuestionForm;
