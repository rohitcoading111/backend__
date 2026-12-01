import { useEffect, useState } from "react";
import {
  deleteInterviewQuestion,
  getInterviewQuestions,
} from "../services/interviewPrepAdminService.js";

const PAGE_SIZE = 10;

const useInterviewQuestionList = () => {
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [categoryId, setCategoryId] = useState("ALL");
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalQuestions: 0,
  });

  useEffect(() => {
    getInterviewQuestions({
      page,
      limit: PAGE_SIZE,
      ...(categoryId !== "ALL" ? { categoryId } : {}),
    })
      .then((result) => {
        setQuestions(result.questions || []);
        setPagination(result.pagination);
        setError("");
      })
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message || "Could not load questions.",
        );
      })
      .finally(() => setIsLoading(false));
  }, [categoryId, page, refreshKey]);

  const changeCategory = (value) => {
    setCategoryId(value);
    setPage(1);
    setIsLoading(true);
    setError("");
  };

  const refresh = () => {
    setIsLoading(true);
    setRefreshKey((current) => current + 1);
  };

  const goToPage = (nextPage) => {
    setPage(nextPage);
    setIsLoading(true);
  };

  const removeQuestion = async (question) => {
    if (!window.confirm(`Delete "${question.title}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(question._id);
    setError("");
    setNotice("");

    try {
      await deleteInterviewQuestion(question._id);
      setNotice("Interview question deleted.");
      setIsLoading(true);
      setPage(questions.length === 1 && page > 1 ? page - 1 : page);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not delete the question.",
      );
    } finally {
      setDeletingId("");
    }
  };

  return {
    questions,
    isLoading,
    error,
    notice,
    deletingId,
    categoryId,
    page,
    pagination,
    changeCategory,
    refresh,
    goToPage,
    removeQuestion,
  };
};

export default useInterviewQuestionList;
