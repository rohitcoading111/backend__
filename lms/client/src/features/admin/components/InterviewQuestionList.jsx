import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#090909] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-white/40 focus:ring-2 focus:ring-white/10";

const badgeClassName =
  "rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-neutral-300";

const InterviewQuestionList = ({ categories, questions, form }) => (
  <section className="min-w-0 rounded-2xl border border-white/10 bg-[#111111] p-4 sm:p-5">
    <div className="mb-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-semibold text-white">
          Existing questions
        </h3>
        <button
          type="button"
          onClick={questions.refresh}
          disabled={questions.isLoading}
          className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-neutral-300 transition hover:bg-white/10 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {questions.notice && (
        <p
          role="status"
          className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-200"
        >
          {questions.notice}
        </p>
      )}

      <form
        onSubmit={questions.submitSearch}
        className="flex gap-2"
        role="search"
        aria-label="Search interview questions"
      >
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search question titles</span>
          <Search
            aria-hidden="true"
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
          />
          <input
            value={questions.searchInput}
            onChange={(event) => questions.setSearchInput(event.target.value)}
            placeholder="Search questions..."
            className={`${inputClassName} mt-0 pl-9`}
          />
        </label>
        <button
          type="submit"
          className="rounded-xl border border-white/15 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          Search
        </button>
      </form>

      <div className="grid gap-2 sm:grid-cols-2">
        <label>
          <span className="sr-only">Filter by category</span>
          <select
            value={questions.categoryId}
            onChange={(event) => questions.changeCategory(event.target.value)}
            className={`${inputClassName} mt-0`}
          >
            <option value="ALL">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by difficulty</span>
          <select
            value={questions.difficulty}
            onChange={(event) => questions.changeDifficulty(event.target.value)}
            className={`${inputClassName} mt-0`}
          >
            <option value="ALL">All difficulty levels</option>
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </label>
      </div>
    </div>

    {questions.error && (
      <p
        role="alert"
        className="mb-3 rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm text-red-200"
      >
        {questions.error}
      </p>
    )}

    <div className="space-y-3">
      {questions.isLoading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-neutral-400">
          <LoaderCircle size={17} className="animate-spin" />
          Loading questions...
        </div>
      ) : questions.questions.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-neutral-400">
          No interview questions match these filters.
        </p>
      ) : (
        questions.questions.map((question) => (
          <article
            key={question._id}
            className="rounded-xl border border-white/10 bg-black/40 p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className={badgeClassName}>
                {question.categoryId?.name || "Uncategorized"}
              </span>
              <span className={badgeClassName}>
                {(question.difficulty || "BEGINNER").toLowerCase()}
              </span>
              <span className="ml-auto text-xs text-neutral-500">
                Order {question.order ?? 0}
              </span>
            </div>

            <h4 className="mt-3 font-semibold leading-6 text-white">
              {question.title}
            </h4>
            <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-neutral-400">
              {question.answer}
            </p>

            {question.tags?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {question.tags.map((tag, index) => (
                  <span
                    key={`${question._id}-${tag}-${index}`}
                    className="rounded-md bg-white/[0.05] px-2 py-1 text-[11px] text-neutral-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 flex justify-end gap-2 border-t border-white/[0.07] pt-3">
              <button
                type="button"
                onClick={() => form.startEditing(question)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-neutral-300 transition hover:bg-white/10 hover:text-white"
              >
                <Pencil size={14} />
                Edit
              </button>
              <button
                type="button"
                onClick={() => questions.removeQuestion(question)}
                disabled={questions.deletingId === question._id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/20 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-400/10 disabled:opacity-50"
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
        ))
      )}
    </div>

    <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4">
      <p className="text-xs text-neutral-500">
        Page {questions.page} of {Math.max(1, questions.pagination.totalPages || 1)}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => questions.goToPage(questions.page - 1)}
          disabled={questions.isLoading || questions.page <= 1}
          aria-label="Previous page"
          className="rounded-lg border border-white/10 p-2 text-neutral-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={() => questions.goToPage(questions.page + 1)}
          disabled={
            questions.isLoading ||
            questions.page >= (questions.pagination.totalPages || 1)
          }
          aria-label="Next page"
          className="rounded-lg border border-white/10 p-2 text-neutral-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  </section>
);

export default InterviewQuestionList;
