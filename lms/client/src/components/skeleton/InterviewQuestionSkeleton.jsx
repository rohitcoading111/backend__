const InterviewQuestionSkeleton = ({ count = 6 }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading interview questions">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="h-6 w-24 max-w-[55%] rounded-full bg-zinc-800" />
          <div className="h-4 w-14 rounded bg-zinc-800" />
        </div>
        <div className="mb-3 space-y-2">
          <div className="h-5 w-full rounded bg-zinc-800" />
          <div className="h-5 w-3/4 rounded bg-zinc-800" />
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="h-7 w-16 rounded-md bg-zinc-800" />
          <div className="h-7 w-20 rounded-md bg-zinc-800" />
          <div className="h-7 w-14 rounded-md bg-zinc-800" />
        </div>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-zinc-800 pt-4">
          <div className="h-4 w-28 max-w-[48%] rounded bg-zinc-800" />
          <div className="h-4 w-24 max-w-[42%] rounded bg-zinc-800" />
        </div>
      </div>
    ))}
  </div>
);

export default InterviewQuestionSkeleton;
