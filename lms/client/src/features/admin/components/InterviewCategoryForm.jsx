import { useState } from "react";
import { FolderPlus, LoaderCircle } from "lucide-react";
import { useDispatch } from "react-redux";
import { addInterviewCategory } from "../thunks/interviewQuestionAdminThunks.js";

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#090909] px-4 py-3 text-sm text-white outline-none transition duration-200 placeholder:text-neutral-600 hover:border-white/20 focus:border-white/40 focus:ring-4 focus:ring-white/[0.05]";

const toSlug = (value) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const InterviewCategoryForm = () => {
  const dispatch = useDispatch();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleNameChange = (event) => {
    const value = event.target.value;
    setName(value);
    if (!slugEdited) setSlug(toSlug(value));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      setIsSaving(true);
      await dispatch(
        addInterviewCategory({
          name: name.trim(),
          slug: slug.trim().toLowerCase(),
          description: description.trim(),
        }),
      ).unwrap();

      setName("");
      setSlug("");
      setDescription("");
      setSlugEdited(false);
      setNotice("Interview category created.");
    } catch (submitError) {
      setError(
        typeof submitError === "string"
          ? submitError
          : "Could not create the category.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-white/10 bg-[#111111] p-4 sm:p-5"
    >
      <div>
        <h3 className="text-base font-semibold text-white">
          Create an interview category
        </h3>
        <p className="mt-1 text-sm text-neutral-400">
          Add a reusable topic, then select it when creating questions.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-sm text-red-200"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-3 py-2.5 text-sm text-emerald-200"
        >
          {notice}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-neutral-300">
          Category name
          <input
            name="name"
            value={name}
            onChange={handleNameChange}
            type="text"
            maxLength={80}
            required
            placeholder="e.g. TypeScript"
            className={inputClassName}
          />
        </label>

        <label className="block text-sm font-medium text-neutral-300">
          URL slug
          <input
            name="slug"
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setSlugEdited(true);
            }}
            type="text"
            maxLength={80}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            required
            placeholder="e.g. typescript"
            className={inputClassName}
          />
          <span className="mt-1.5 block text-xs text-neutral-500">
            Lowercase letters, numbers, and hyphens only.
          </span>
        </label>
      </div>

      <label className="block text-sm font-medium text-neutral-300">
        Description <span className="font-normal text-neutral-500">(optional)</span>
        <textarea
          name="description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={500}
          rows={3}
          placeholder="What this interview topic covers..."
          className={`${inputClassName} resize-y leading-6`}
        />
      </label>

      <button
        type="submit"
        disabled={isSaving || !name.trim() || !slug.trim()}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSaving ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <FolderPlus size={17} />
        )}
        {isSaving ? "Creating..." : "Create category"}
      </button>
    </form>
  );
};

export default InterviewCategoryForm;
