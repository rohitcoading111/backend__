import { useState } from "react";
import { FolderPlus, ListChecks, Plus } from "lucide-react";
import InterviewQuestionForm from "./InterviewQuestionForm.jsx";
import InterviewQuestionList from "./InterviewQuestionList.jsx";
import InterviewCategoryForm from "./InterviewCategoryForm.jsx";
import useInterviewQuestionCategories from "../hooks/useInterviewQuestionCategories.js";
import useInterviewQuestionForm from "../hooks/useInterviewQuestionForm.js";
import useInterviewQuestionList from "../hooks/useInterviewQuestionList.js";

const InterviewQuestionManager = () => {
  const [activePanel, setActivePanel] = useState("");

  const showPanel = (panel) => {
    setActivePanel((current) => (current === panel ? "" : panel));
  };

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
          Content management
        </p>
        <h2 className="mt-1 text-xl font-bold text-white">
          Interview Prep Questions
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Add questions or view and delete existing ones.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => showPanel("category")}
          aria-expanded={activePanel === "category"}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
            activePanel === "category"
              ? "border-white/40 bg-white/10"
              : "border-white/10 bg-[#111111] hover:bg-white/[0.05]"
          }`}
        >
          <FolderPlus size={19} className="shrink-0 text-white" />
          <span>
            <span className="block text-sm font-semibold text-white">
              Add Category
            </span>
            <span className="mt-1 block text-xs text-neutral-400">
              Create a topic for interview questions.
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => showPanel("add")}
          aria-expanded={activePanel === "add"}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
            activePanel === "add"
              ? "border-white/40 bg-white/10"
              : "border-white/10 bg-[#111111] hover:bg-white/[0.05]"
          }`}
        >
          <Plus size={19} className="shrink-0 text-white" />
          <span>
            <span className="block text-sm font-semibold text-white">
              Add Question
            </span>
            <span className="mt-1 block text-xs text-neutral-400">
              Create a question in a category.
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => showPanel("list")}
          aria-expanded={activePanel === "list"}
          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
            activePanel === "list"
              ? "border-white/40 bg-white/10"
              : "border-white/10 bg-[#111111] hover:bg-white/[0.05]"
          }`}
        >
          <ListChecks size={19} className="shrink-0 text-white" />
          <span>
            <span className="block text-sm font-semibold text-white">
              View / Delete Questions
            </span>
            <span className="mt-1 block text-xs text-neutral-400">
              Browse questions by category and delete them.
            </span>
          </span>
        </button>
      </div>

      {activePanel === "category" && <InterviewCategoryForm />}
      {activePanel === "add" && <AddQuestionPanel />}
      {activePanel === "list" && <QuestionListPanel />}
    </div>
  );
};

const AddQuestionPanel = () => {
  const categories = useInterviewQuestionCategories();
  const form = useInterviewQuestionForm(categories.categories);

  return (
    <InterviewQuestionForm
      categories={categories.categories}
      categoriesLoading={categories.isLoading}
      categoriesError={categories.error}
      form={form}
    />
  );
};

const QuestionListPanel = () => {
  const categories = useInterviewQuestionCategories();
  const questions = useInterviewQuestionList();

  return (
    <div className="space-y-3">
      {categories.error && (
        <p role="alert" className="text-sm text-red-300">
          Could not load categories: {categories.error}
        </p>
      )}
      <InterviewQuestionList
        categories={categories.categories}
        questions={questions}
      />
    </div>
  );
};

export default InterviewQuestionManager;
