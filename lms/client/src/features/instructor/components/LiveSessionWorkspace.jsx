import { useEffect, useId, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ChevronDown, Radio } from "lucide-react";
import useLiveSession from "../hooks/useLiveSession";
import PremiumSelect from "./PremiumSelect";
import { fetchCourseModules } from "../thunks/moduleThunks";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black";

function LiveSessionWorkspace() {
  const uid = useId();
  const dispatch = useDispatch();
  const { courses = [] } = useSelector((state) => state.instructor);
  const {
    modules,
    loading: modulesLoading,
    error: modulesError,
    courseId: modulesCourseId,
  } = useSelector((state) => state.modules);
  const [recordingEnabled, setRecordingEnabled] = useState(true);
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [liveTitle, setLiveTitle] = useState("");

  const {
    selectedCourseId,
    setSelectedCourseId,
    handleStartLive,
    activeSession,
    activeSessionCourseId,
    resumeError,
    loading,
    error,
  } = useLiveSession();

  useEffect(() => {
    if (selectedCourseId) {
      dispatch(fetchCourseModules(selectedCourseId));
    }
  }, [dispatch, selectedCourseId]);

  const handleCourseChange = (courseId) => {
    setSelectedModuleId("");
    setSelectedCourseId(courseId);
  };

  const selectedCourse = courses.find((course) => course._id === selectedCourseId);
  const isActiveSession = Boolean(
    activeSession && activeSessionCourseId === selectedCourseId
  );
  const activeSessionModuleId =
    activeSession?.module?._id || activeSession?.module || "";
  const moduleValue =
    isActiveSession && activeSessionModuleId
      ? String(activeSessionModuleId)
      : selectedModuleId;
  const titleValue =
    isActiveSession && activeSession.title
      ? activeSession.title
      : liveTitle;
  const availableModules =
    modulesCourseId === selectedCourseId ? modules : [];
  const moduleSelectDisabled =
    !selectedCourseId ||
    modulesLoading ||
    modulesCourseId !== selectedCourseId ||
    isActiveSession;
  const isRecordingEnabled = isActiveSession
    ? Boolean(activeSession.recordingEnabled)
    : recordingEnabled;
  const isCheckingActiveSession = Boolean(
    selectedCourseId &&
      (activeSessionCourseId !== selectedCourseId || loading)
  );

  const courseOptions = courses.map((course) => ({
    value: course._id,
    label: course.title,
    badge: course.status === "DRAFT" ? "Draft" : undefined,
  }));
  return (
    <div className="text-white">
      {/* Header */}
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/80">
          <Radio size={21} />
        </span>
        <div>
          <h3 className="text-xl font-semibold tracking-tight">Live classes</h3>
          <p className="mt-1 text-sm text-white/40">
            {isActiveSession
              ? "Your live session is still running."
              : "Select a course and start your live session."}
          </p>
        </div>
      </div>

      {/* Start card */}
      <div className="mt-8 max-w-2xl rounded-3xl border border-white/10 bg-black p-6 sm:p-8">
        <label
          htmlFor={`${uid}-course`}
          className="mb-2 block text-sm font-medium text-white/80"
        >
          Select course
        </label>

        <PremiumSelect
          id={`${uid}-course`}
          options={courseOptions}
          value={selectedCourseId}
          onChange={handleCourseChange}
          disabled={loading}
          placeholder="Choose a course"
          emptyText="No courses yet"
        />

        <label
          htmlFor={`${uid}-module`}
          className="mb-2 mt-6 block text-sm font-medium text-white/80"
        >
          Select module <span className="text-white/50">*</span>
        </label>
        <div className="relative">
          <select
            id={`${uid}-module`}
            required={!isActiveSession}
            aria-required={!isActiveSession}
            value={moduleValue}
            onChange={(event) => setSelectedModuleId(event.target.value)}
            disabled={moduleSelectDisabled}
            className="w-full appearance-none rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 pr-10 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="" disabled className="bg-black text-white/50">
              {!selectedCourseId
                ? "Choose a course first"
                : modulesLoading || modulesCourseId !== selectedCourseId
                  ? "Loading modules..."
                  : availableModules.length
                    ? "Choose a module"
                    : "No modules available"}
            </option>
            {availableModules.map((module) => (
              <option
                key={module._id}
                value={module._id}
                className="bg-black text-white"
              >
                {module.title}
              </option>
            ))}
          </select>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/60"
          />
        </div>
        {modulesError && modulesCourseId === selectedCourseId && (
          <p role="alert" className="mt-2 text-sm text-white/70">
            {modulesError}
          </p>
        )}

        <label
          htmlFor={`${uid}-title`}
          className="mb-2 mt-6 block text-sm font-medium text-white/80"
        >
          Today's live class title <span className="text-white/50">*</span>
        </label>
        <input
          id={`${uid}-title`}
          type="text"
          required={!isActiveSession}
          aria-required={!isActiveSession}
          minLength={3}
          maxLength={150}
          value={titleValue}
          onChange={(event) => setLiveTitle(event.target.value)}
          disabled={isActiveSession}
          placeholder="e.g. React components and props"
          className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-50"
        />

        {/* Selected course summary */}
        {selectedCourse && (
          <div className="mt-5 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            {selectedCourse.thumbnail?.url ? (
              <img
                src={selectedCourse.thumbnail.url}
                alt=""
                className="h-14 w-14 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white/30">
                <Radio size={20} />
              </span>
            )}

            <div className="min-w-0">
              <p className="text-xs text-white/40">
                {isActiveSession ? "Live session in progress" : "You will go live in"}
              </p>
              <p className="mt-0.5 truncate font-medium">
                {selectedCourse.title}
              </p>
            </div>
          </div>
        )}
        {/* Recording Settings */}
        <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div>
            <p className="font-medium text-white">
              {isRecordingEnabled ? "Recording Enabled" : "Recording Disabled"}
            </p>
            <p className="mt-1 text-xs text-white/40">
              Choose whether to record your next live session.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-label={`${
              isRecordingEnabled ? "Disable" : "Enable"
            } live session recording`}
            aria-checked={isRecordingEnabled}
            disabled={loading || isActiveSession}
            onClick={() => setRecordingEnabled((previous) => !previous)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              isRecordingEnabled ? "bg-white" : "bg-white/20"
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full transition-all ${
                isRecordingEnabled ? "left-6 bg-black" : "left-1 bg-white"
              }`}
            />
          </button>
        </div>

        {isActiveSession && (
          <p className="mt-5 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3 text-sm text-white/80">
            This course already has a live session. Continue it instead of
            starting another one.
          </p>
        )}

        {(error || resumeError) && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3 text-sm text-white/80"
          >
            {error || resumeError}
          </p>
        )}

        <button
          type="button"
          onClick={() =>
            handleStartLive(moduleValue, titleValue, recordingEnabled)
          }
          disabled={
            !selectedCourseId ||
            (!isActiveSession && !selectedModuleId) ||
            (!isActiveSession && titleValue.trim().length < 3) ||
            loading ||
            isCheckingActiveSession
          }
          className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black transition-all hover:bg-white/85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:scale-100 ${focusRing}`}
        >
          {loading ? (
            <svg
              className="h-4 w-4 animate-spin motion-reduce:animate-none"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeOpacity="0.25"
                strokeWidth="3"
              />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <Radio size={17} />
          )}
          {loading
            ? "Please wait"
            : isCheckingActiveSession
              ? "Checking live session"
              : isActiveSession
                ? "Continue live"
                : "Start live session"}
        </button>
      </div>
    </div>
  );
}

export default LiveSessionWorkspace;