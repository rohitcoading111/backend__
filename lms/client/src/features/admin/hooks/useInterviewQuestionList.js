import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchInterviewQuestions,
  removeInterviewQuestion,
} from "../thunks/interviewQuestionAdminThunks.js";

const PAGE_SIZE = 10;

const useInterviewQuestionList = () => {
  const dispatch = useDispatch();
  const {
    questions,
    questionsLoading,
    questionsError,
    pagination,
    deletingQuestionId,
  } = useSelector((state) => state.interviewQuestionAdmin);
  const [notice, setNotice] = useState("");

  const [categoryId, setCategoryId] = useState("ALL");
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(
      fetchInterviewQuestions({
        page,
        limit: PAGE_SIZE,
        categoryId: categoryId === "ALL" ? undefined : categoryId,
      }),
    );
  }, [dispatch, page, categoryId]);

  const changeCategory = (value) => {
    setCategoryId(value);
    setPage(1);
  };

  const refresh = useCallback(
    () =>
      dispatch(
        fetchInterviewQuestions({
          page,
          limit: PAGE_SIZE,
          categoryId: categoryId === "ALL" ? undefined : categoryId,
        }),
      ),
    [dispatch, page, categoryId],
  );

  const goToPage = (newPage) => {
    setPage(newPage);
  };

  const removeQuestion = async (question) => {
    const confirmed = window.confirm(
      `Delete "${question.title}"?`
    );

    if (!confirmed) return;

    setNotice("");

    const result = await dispatch(removeInterviewQuestion(question._id));
    if (removeInterviewQuestion.fulfilled.match(result)) {
      setNotice("Interview question deleted.");

      if (questions.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await refresh();
      }
    }
  };

  const loading = questionsLoading;
  const error = questionsError;

  return {
    questions,
    loading,
    error,
    notice,
    deletingId: deletingQuestionId,
    categoryId,
    page,
    totalPages: pagination.totalPages || 1,
    changeCategory,
    refresh,
    goToPage,
    removeQuestion,
  };
};

export default useInterviewQuestionList;