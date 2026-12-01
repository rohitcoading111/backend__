import { LoaderCircle, Pencil, Plus, X } from "lucide-react";

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#090909] px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-white/40 focus:ring-2 focus:ring-white/10";

const InterviewQuestionForm = ({
  categories,
  categoriesLoading,
  categoriesError,
  form,
}) => (
  <form
    onSubmit={form.submitForm}
    className="h-fit space-y-4 rounded-2xl border border-white/10 bg-[#111111] p-4 sm:p-5"
  >
    <div className="flex items-center justify-between gap-3">
      <h3 className="text-base font-semibold text-white">
        {form.editingId ? "Edit question" : "Add a question"}
      </h3>
      {form.editingId && (
        <button
          type="button"
          onClick={form.resetForm}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-400 transition hover:bg-white/10 hover:text-white"
        >
          <X size={14} />
          Cancel
        </button>
      )}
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

    <label className="block text-sm font-medium text-neutral-300">
      Category
      <select
        name="categoryId"
        value={form.selectedCategoryId}
        onChange={form.updateFormField}
        disabled={categoriesLoading || categories.length === 0}
        required
        className={inputClassName}
      >
        <option value="">
          {categoriesLoading ? "Loading categories..." : "Select category"}
        </option>
        {categories.map((category) => (
          <option key={category._id} value={category._id}>
            {category.name}
          </option>
        ))}
      </select>
    </label>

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
      <label className="block text-sm font-medium text-neutral-300">
        Difficulty
        <select
          name="difficulty"
          value={form.form.difficulty}
          onChange={form.updateFormField}
          className={inputClassName}
        >
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
      </label>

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
      ) : form.editingId ? (
        <Pencil size={16} />
      ) : (
        <Plus size={17} />
      )}
      {form.isSaving
        ? "Saving..."
        : form.editingId
          ? "Save changes"
          : "Add question"}
    </button>
  </form>
);

export default InterviewQuestionForm;
