import { useEffect, useState } from "react";
import { getInterviewCategories } from "../services/interviewPrepAdminService.js";

const useInterviewQuestionCategories = () => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getInterviewCategories()
      .then((result) => setCategories(result.categories || []))
      .catch((error) =>
        setError(error.response?.data?.message || "Could not load categories."),
      )
      .finally(() => setIsLoading(false));
  }, []);

  return { categories, isLoading, error };
};

export default useInterviewQuestionCategories;
