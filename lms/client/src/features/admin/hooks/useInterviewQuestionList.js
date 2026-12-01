import { useEffect, useState } from "react";
import {
  deleteInterviewQuestion,
  getInterviewQuestions,
} from "../services/interviewPrepAdminService.js";

const PAGE_SIZE = 10;

const useInterviewQuestionList = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [categoryId, setCategoryId] = useState("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deletingId, setDeletingId] = useState("");

  const [reload, setReload] = useState(0);

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getInterviewQuestions({
          page,
          limit: PAGE_SIZE,
          categoryId: categoryId === "ALL" ? undefined : categoryId,
        });

        setQuestions(result.questions || []);
        setTotalPages(result.pagination?.totalPages || 1);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load questions."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [page, categoryId, reload]);

  const changeCategory = (value) => {
    setCategoryId(value);
    setPage(1);
  };

  const refresh = () => {
    setReload((previous) => previous + 1);
  };

  const goToPage = (newPage) => {
    setPage(newPage);
  };

  const removeQuestion = async (question) => {
    const confirmed = window.confirm(
      `Delete "${question.title}"?`
    );

    if (!confirmed) return;

    setDeletingId(question._id);
    setError("");
    setNotice("");

    try {
      await deleteInterviewQuestion(question._id);

      setNotice("Interview question deleted.");

      if (questions.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        refresh();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not delete the question."
      );
    } finally {
      setDeletingId("");
    }
  };

  return {
    questions,
    loading,
    error,
    notice,
    deletingId,
    categoryId,
    page,
    totalPages,
    changeCategory,
    refresh,
    goToPage,
    removeQuestion,
  };
};

export default useInterviewQuestionList;