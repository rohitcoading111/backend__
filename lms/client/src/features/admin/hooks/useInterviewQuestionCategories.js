import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchInterviewQuestionCategories } from "../thunks/interviewQuestionAdminThunks.js";

const useInterviewQuestionCategories = () => {
  const dispatch = useDispatch();
  const { categories, categoriesLoading, categoriesError } = useSelector(
    (state) => state.interviewQuestionAdmin,
  );

  useEffect(() => {
    dispatch(fetchInterviewQuestionCategories());
  }, [dispatch]);

  return {
    categories,
    isLoading: categoriesLoading,
    error: categoriesError,
  };
};

export default useInterviewQuestionCategories;
