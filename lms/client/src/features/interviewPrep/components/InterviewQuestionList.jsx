
import { useEffect, useState } from "react";
import InterviewQuestionCard from "./InterviewQuestionCard";

const getColumnCount = () => {
  if (window.matchMedia("(min-width: 1280px)").matches) return 3;
  if (window.matchMedia("(min-width: 640px)").matches) return 2;
  return 1;
};

const InterviewQuestionList = ({
  questions,
  onQuestionClick,
  expandedQuestionId,
  user,
  isQuestionCompleted,
  onCompleteQuestion,
  completionLoading,
  hasMore,
  loading,
}) => {
  const [columnCount, setColumnCount] = useState(getColumnCount);

  useEffect(() => {
    const updateColumnCount = () => setColumnCount(getColumnCount());
    window.addEventListener("resize", updateColumnCount);
    return () => window.removeEventListener("resize", updateColumnCount);
  }, []);

  const columns = Array.from({ length: columnCount }, () => []);
  questions?.forEach((question, index) => {
    columns[index % columnCount].push(question);
  });

  if (!questions?.length && !loading) {
    return (
      <div className="py-16 text-center">
        <h3 className="text-lg font-semibold text-zinc-300">
          No interview questions found
        </h3>

        <p className="mt-2 text-sm text-zinc-500">
          Questions will appear here once available.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {columns.map((column, columnIndex) => (
          <div key={columnIndex} className="flex flex-col gap-5">
            {column.map((question) => (
              <InterviewQuestionCard
                key={question._id}
                question={question}
                onClick={() => onQuestionClick(question._id)}
                isExpanded={expandedQuestionId === question._id}
                user={user}
                isCompleted={isQuestionCompleted(question._id)}
                onComplete={() => onCompleteQuestion(question._id)}
                completionLoading={completionLoading}
              />
            ))}
          </div>
        ))}
      </div>

      {hasMore && loading && questions.length > 0 && (
        <p className="py-8 text-center text-sm text-zinc-400">
          Loading remaining questions...
        </p>
      )}

      {!hasMore && questions.length > 0 && (
        <p className="py-8 text-center text-sm text-zinc-500">
          You have reached the end of the questions.
        </p>
      )}
    </>
  );
};

export default InterviewQuestionList;
