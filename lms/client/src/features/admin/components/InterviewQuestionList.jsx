
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import PremiumSelect from "../../instructor/components/PremiumSelect.jsx";

const InterviewQuestionList = ({ categories, questions }) => {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#111111] p-4 sm:p-5">
      {/* Header */}
      <div className="mb-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-white">
            Existing questions
          </h3>

          <button
            onClick={questions.refresh}
            disabled={questions.loading}
            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-neutral-300 hover:bg-white/10 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {/* Success message */}
        {questions.notice && (
          <p className="text-sm text-emerald-300">
            {questions.notice}
          </p>
        )}

        {/* Category filter */}
        <PremiumSelect
          id="interview-question-category-filter"
          options={[
            { value: "ALL", label: "All categories" },
            ...categories.map((category) => ({
              value: category._id,
              label: category.name,
            })),
          ]}
          value={questions.categoryId}
          onChange={questions.changeCategory}
          placeholder="All categories"
          emptyText="No categories available"
        />
      </div>

      {/* Error */}
      {questions.error && (
        <p className="mb-3 text-sm text-red-300">
          {questions.error}
        </p>
      )}

      {/* Questions */}
      {questions.loading && questions.questions.length === 0 ? (
        <div className="flex justify-center py-10 text-neutral-400">
          <LoaderCircle className="animate-spin" size={20} />
        </div>
      ) : questions.questions.length === 0 ? (
        <p className="py-10 text-center text-sm text-neutral-400">
          No questions found.
        </p>
      ) : (
        <div className="space-y-3">
          {questions.questions.map((question) => (
            <article
              key={question._id}
              className="rounded-xl border border-white/10 bg-black/40 p-4"
            >
              {/* Category and difficulty */}
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-neutral-300">
                  {question.categoryId?.name || "Uncategorized"}
                </span>

                <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-neutral-300">
                  {question.difficulty || "BEGINNER"}
                </span>

                <span className="ml-auto text-xs text-neutral-500">
                  Order: {question.order ?? 0}
                </span>
              </div>

              {/* Question */}
              <h4 className="mt-3 font-semibold text-white">
                {question.title}
              </h4>

              {/* Answer */}
              <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-neutral-400">
                {question.answer}
              </p>

              {/* Tags */}
              {question.tags?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {question.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="rounded-md bg-white/5 px-2 py-1 text-xs text-neutral-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Delete */}
              <div className="mt-4 flex justify-end border-t border-white/10 pt-3">
                <button
                  onClick={() => questions.removeQuestion(question)}
                  disabled={
                    questions.loading ||
                    questions.deletingId === question._id
                  }
                  className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-neutral-300 hover:bg-white/10 disabled:opacity-50"
                >
                  {questions.deletingId === question._id ? (
                    <LoaderCircle size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}

                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
        <p className="text-xs text-neutral-500">
          Page {questions.page} of {questions.totalPages}
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => questions.goToPage(questions.page - 1)}
            disabled={questions.loading || questions.page <= 1}
            className="rounded-lg border border-white/10 p-2 text-neutral-300 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>

          <button
            onClick={() => questions.goToPage(questions.page + 1)}
            disabled={
              questions.loading ||
              questions.page >= questions.totalPages
            }
            className="rounded-lg border border-white/10 p-2 text-neutral-300 disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default InterviewQuestionList;
