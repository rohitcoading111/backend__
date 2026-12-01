import { useEffect, useState } from "react";
import {
  deleteInterviewQuestion,
  getInterviewQuestions,
} from "../services/interviewPrepAdminService.js";

const PAGE_SIZE = 10;

const useAdminInterviewQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("ALL");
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
      ...(search ? { search } : {}),
      ...(difficulty !== "ALL" ? { difficulty } : {}),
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
  }, [categoryId, difficulty, page, refreshKey, search]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setIsLoading(true);
    setError("");

    const nextSearch = searchInput.trim();
    if (nextSearch === search) {
      setRefreshKey((current) => current + 1);
    } else {
      setSearch(nextSearch);
    }
  };

  const changeDifficulty = (value) => {
    setDifficulty(value);
    setPage(1);
    setIsLoading(true);
    setError("");
  };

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
    setIsLoading(true);
    setPage(nextPage);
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

  const reloadFirstPage = () => {
    setIsLoading(true);
    setPage(1);
    setRefreshKey((current) => current + 1);
  };

  return {
    questions,
    isLoading,
    error,
    notice,
    deletingId,
    searchInput,
    setSearchInput,
    difficulty,
    categoryId,
    page,
    pagination,
    submitSearch,
    changeDifficulty,
    changeCategory,
    refresh,
    goToPage,
    removeQuestion,
    reloadFirstPage,
  };
};

export default useAdminInterviewQuestions;
