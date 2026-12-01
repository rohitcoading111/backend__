import { useState } from "react";
import {
  createInterviewQuestion,
  updateInterviewQuestion,
} from "../services/interviewPrepAdminService.js";

const emptyForm = {
  categoryId: "",
  title: "",
  answer: "",
  difficulty: "BEGINNER",
  tags: "",
  order: "0",
};

const useInterviewQuestionForm = (categories, afterSave) => {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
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

  const resetForm = () => {
    setForm({ ...emptyForm, categoryId: categories[0]?._id || "" });
    setEditingId("");
    setError("");
    setNotice("");
  };

  const startEditing = (question) => {
    const categoryId =
      typeof question.categoryId === "object"
        ? question.categoryId?._id
        : question.categoryId;

    setForm({
      categoryId: categoryId || "",
      title: question.title || "",
      answer: question.answer || "",
      difficulty: question.difficulty || "BEGINNER",
      tags: (question.tags || []).join(", "),
      order: String(question.order ?? 0),
    });
    setEditingId(question._id);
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
      const wasEditing = Boolean(editingId);
      if (wasEditing) {
        await updateInterviewQuestion(editingId, question);
      } else {
        await createInterviewQuestion(question);
      }

      resetForm();
      setNotice(
        wasEditing
          ? "Interview question updated."
          : "Interview question added.",
      );
      await afterSave();
    } catch (error) {
      setError(
        error.response?.data?.message || "Could not save the question.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return {
    form,
    selectedCategoryId,
    editingId,
    isSaving,
    error,
    notice,
    updateFormField,
    resetForm,
    startEditing,
    submitForm,
  };
};

export default useInterviewQuestionForm;
