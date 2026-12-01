
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import { useInterviewQuestions } from "./useInterviewQuestions";
import { useInterviewProgress } from "./useInterviewProgress";
import { useCompleteInterviewQuestion } from "./useCompleteInterviewQuestion";

const PAGE_SIZE = 50;

export const useInterviewPrepPage = () => {
  const user = useSelector((state) => state.auth.user);

  const {
    questions,
    pagination,
    loading,
    error,
    fetchQuestions,
  } = useInterviewQuestions();

  const {
    progress,
    progressLoading,
    fetchProgress,
  } = useInterviewProgress();

  const {
    completeQuestion,
    completionLoading,
  } = useCompleteInterviewQuestion();

  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("ALL");
  const [expandedQuestionId, setExpandedQuestionId] = useState(null);

  // Load every page so topic counts and question cards include the full result set.
  useEffect(() => {
    const params = {
      page: 1,
      limit: PAGE_SIZE,
    };

    if (search.trim()) params.search = search.trim();
    if (difficulty !== "ALL") params.difficulty = difficulty;

    let activeRequest;
    let isCurrent = true;

    const fetchAllPages = async () => {
      activeRequest = fetchQuestions(params);
      let result = await activeRequest;

      if (!isCurrent || result.meta.requestStatus !== "fulfilled") return;

      const totalPages = result.payload.pagination?.totalPages || 1;

      for (let page = 2; page <= totalPages && isCurrent; page += 1) {
        activeRequest = fetchQuestions({ ...params, page });
        result = await activeRequest;

        if (!isCurrent || result.meta.requestStatus !== "fulfilled") return;
      }
    };

    void fetchAllPages();

    return () => {
      isCurrent = false;
      activeRequest?.abort();
    };
  }, [search, difficulty, fetchQuestions]);

  // Fetch user progress
  useEffect(() => {
    if (user) fetchProgress();
  }, [user, fetchProgress]);

  // Extract completed question IDs
  const completedQuestionIds = progress.map((item) =>
    typeof item.questionId === "object"
      ? item.questionId?._id
      : item.questionId
  );

  const isQuestionCompleted = (questionId) =>
    completedQuestionIds.includes(questionId);

  // Expand / collapse question
  const handleQuestionClick = (questionId) => {
    setExpandedQuestionId((previousId) =>
      previousId === questionId ? null : questionId
    );
  };

  // Mark question completed
  const handleCompleteQuestion = async (questionId) => {
    const result = await completeQuestion(questionId);

    if (result.meta?.requestStatus === "fulfilled") {
      await fetchProgress();
    }

    return result;
  };

  const completedCount = completedQuestionIds.length;

  return {
    user,
    questions,
    pagination,
    loading,
    error,

    progress,
    progressLoading,
    completionLoading,

    search,
    setSearch,

    difficulty,
    setDifficulty,

    expandedQuestionId,
    handleQuestionClick,

    completedQuestionIds,
    completedCount,
    isQuestionCompleted,

    handleCompleteQuestion,

    fetchQuestions,
    fetchProgress,
  };
};
