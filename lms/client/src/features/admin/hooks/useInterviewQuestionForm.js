import { useState } from "react";
import { createInterviewQuestion } from "../services/interviewPrepAdminService.js";

const emptyForm = {
  categoryId: "",
  title: "",
  answer: "",
  difficulty: "BEGINNER",
  tags: "",
  order: "0",
};

const useInterviewQuestionForm = (categories) => {
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const selectedCategoryId = form.categoryId || categories[0]?._id || "";

  const updateFormField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
    setNotice("");
  };

  const updateCategory = (categoryId) => {
    setForm((current) => ({ ...current, categoryId }));
    setError("");
    setNotice("");
  };

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const title = form.title.trim();
    const answer = form.answer.trim();
    const order = Number(form.order);

    if (!selectedCategoryId) {
      setError("Select an active category before saving the question.");
      return;
    }
    if (title.length < 5 || title.length > 300) {
      setError("Question title must be between 5 and 300 characters.");
      return;
    }
    if (answer.length < 10) {
      setError("Answer must be at least 10 characters long.");
      return;
    }
    if (!Number.isInteger(order) || order < 0) {
      setError("Display order must be a non-negative whole number.");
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

    setIsSaving(true);
    try {
      await createInterviewQuestion(question);
      setForm({ ...emptyForm, categoryId: selectedCategoryId });
      setNotice("Interview question added.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not save the question.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return {
    form,
    selectedCategoryId,
    isSaving,
    error,
    notice,
    updateFormField,
    updateCategory,
    submitForm,
  };
};

export default useInterviewQuestionForm;
