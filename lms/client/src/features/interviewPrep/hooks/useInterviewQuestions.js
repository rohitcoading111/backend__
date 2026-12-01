import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchInterviewQuestions } from "../thunks/interviewPrepThunk";

export const useInterviewQuestions = () => {
  const dispatch = useDispatch();

  const {
    questions,
    pagination,
    loading,
    error,
  } = useSelector((state) => state.interviewPrep);

  const fetchQuestions = useCallback((params = {}) => {
    return dispatch(fetchInterviewQuestions(params));
  }, [dispatch]);

  return {
    questions,
    pagination,
    loading,
    error,
    fetchQuestions,
  };
};