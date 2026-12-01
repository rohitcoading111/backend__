import InterviewQuestionForm from "./InterviewQuestionForm.jsx";
import InterviewQuestionList from "./InterviewQuestionList.jsx";
import useAdminInterviewQuestions from "../hooks/useAdminInterviewQuestions.js";
import useInterviewQuestionCategories from "../hooks/useInterviewQuestionCategories.js";
import useInterviewQuestionForm from "../hooks/useInterviewQuestionForm.js";

const InterviewQuestionManager = () => {
  const categoriesState = useInterviewQuestionCategories();
  const questionsState = useAdminInterviewQuestions();
  const formState = useInterviewQuestionForm(
    categoriesState.categories,
    questionsState.reloadFirstPage,
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
            Content management
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            Interview Prep Questions
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Add, edit, and organize questions shown on the public interview
            preparation page.
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-neutral-300">
          {questionsState.pagination.totalQuestions} questions
        </span>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.2fr)]">
        <InterviewQuestionForm
          categories={categoriesState.categories}
          categoriesLoading={categoriesState.isLoading}
          categoriesError={categoriesState.error}
          form={formState}
        />
        <InterviewQuestionList
          categories={categoriesState.categories}
          questions={questionsState}
          form={formState}
        />
      </div>
    </div>
  );
};

export default InterviewQuestionManager;
