import PremiumSelect from "../../instructor/components/PremiumSelect.jsx";

const InterviewPrepFilters = ({
  search,
  onSearchChange,
  difficulty,
  onDifficultyChange,
}) => {
  const difficulties = ["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED"];

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row">
      {/* Search */}
      <div className="relative flex-1">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
          ⌕
        </span>

        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search interview questions..."
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-neutral-200 outline-none transition focus:border-white/40"
        />
      </div>

      {/* Difficulty Filter */}
      <div className="sm:w-56">
        <PremiumSelect
          id="interview-difficulty-filter"
          options={difficulties.map((level) => ({
            value: level,
            label: level === "ALL" ? "All Difficulties" : level,
          }))}
          value={difficulty}
          onChange={onDifficultyChange}
          placeholder="All Difficulties"
        />
      </div>
    </div>
  );
};

export default InterviewPrepFilters;