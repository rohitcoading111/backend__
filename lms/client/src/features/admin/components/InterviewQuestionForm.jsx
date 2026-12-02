import { LoaderCircle, Plus } from "lucide-react";
import PremiumSelect from "../../instructor/components/PremiumSelect.jsx";

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#090909] px-4 py-3 text-sm text-white outline-none transition duration-200 placeholder:text-neutral-600 hover:border-white/20 focus:border-white/40 focus:ring-4 focus:ring-white/[0.05]";

const InterviewQuestionForm = ({
  categories,
  categoriesLoading,
  categoriesError,
  form,
}) => (
  <form
    onSubmit={form.submitForm}
    className="h-fit space-y-4 rounded-2xl border border-white/10 bg-[#111111] p-4 sm:p-5 xl:sticky xl:top-6"
  >
    <div className="space-y-1">
      <h3 className="text-base font-semibold text-white">Add a question</h3>
      <p className="text-sm text-neutral-400">
        Choose a category, then add the question and its answer.
      </p>
    </div>

    {form.error && (
      <p
        role="alert"
        className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm text-red-200"
      >
        {form.error}
      </p>
    )}
    {form.notice && (
      <p
        role="status"
        className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-200"
      >
        {form.notice}
      </p>
    )}

    <div>
      <label
        htmlFor="interview-question-category"
        className="block text-sm font-medium text-neutral-300"
      >
        Category
      </label>
      <div className="mt-2">
        <PremiumSelect
          id="interview-question-category"
          options={categories.map((category) => ({
            value: category._id,
            label: category.name,
          }))}
          value={form.selectedCategoryId}
          onChange={form.updateCategory}
          disabled={categoriesLoading || categories.length === 0}
          placeholder={
            categoriesLoading ? "Loading categories..." : "Select category"
          }
          emptyText="No active categories available"
        />
      </div>
    </div>

    {categoriesError && (
      <p role="alert" className="text-sm text-red-300">
        Could not load categories: {categoriesError}
      </p>
    )}
    {!categoriesLoading && !categoriesError && categories.length === 0 && (
      <p role="alert" className="text-sm text-amber-200">
        No active interview categories are available. Activate one before
        adding questions.
      </p>
    )}

    <label className="block text-sm font-medium text-neutral-300">
      Question
      <input
        name="title"
        value={form.form.title}
        onChange={form.updateFormField}
        type="text"
        maxLength={300}
        required
        placeholder="e.g. What is the event loop in JavaScript?"
        className={inputClassName}
      />
    </label>

    <label className="block text-sm font-medium text-neutral-300">
      Answer
      <textarea
        name="answer"
        value={form.form.answer}
        onChange={form.updateFormField}
        rows={7}
        required
        placeholder="Write a clear explanation for candidates..."
        className={`${inputClassName} resize-y leading-6`}
      />
    </label>

    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label
          htmlFor="interview-question-difficulty"
          className="block text-sm font-medium text-neutral-300"
        >
          Difficulty
        </label>
        <div className="mt-2">
          <PremiumSelect
            id="interview-question-difficulty"
            options={[
              { value: "BEGINNER", label: "Beginner" },
              { value: "INTERMEDIATE", label: "Intermediate" },
              { value: "ADVANCED", label: "Advanced" },
            ]}
            value={form.form.difficulty}
            onChange={(value) => form.updateFormValue("difficulty", value)}
          />
        </div>
      </div>

      <label className="block text-sm font-medium text-neutral-300">
        Display order
        <input
          name="order"
          type="number"
          min="0"
          step="1"
          value={form.form.order}
          onChange={form.updateFormField}
          className={inputClassName}
        />
      </label>
    </div>

    <label className="block text-sm font-medium text-neutral-300">
      Tags
      <input
        name="tags"
        value={form.form.tags}
        onChange={form.updateFormField}
        placeholder="javascript, async, runtime"
        className={inputClassName}
      />
      <span className="mt-1.5 block text-xs text-neutral-500">
        Separate tags with commas.
      </span>
    </label>

    <button
      type="submit"
      disabled={
        form.isSaving || categoriesLoading || categories.length === 0
      }
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {form.isSaving ? (
        <LoaderCircle size={16} className="animate-spin" />
      ) : (
        <Plus size={17} />
      )}
      {form.isSaving ? "Saving..." : "Add question"}
    </button>
  </form>
);

export default InterviewQuestionForm;
