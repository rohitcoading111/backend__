
import { FcGoogle } from "react-icons/fc";
import { auth, googleProvider } from "../../firebase.js";
import { signInWithPopup } from "firebase/auth";
import { login } from "../features/login.js";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice.js";
import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { Folder, Loader2, Plus, X } from "lucide-react";
import { getProjects, getStarredProjects } from "../features/project.js";
import { setProjects } from "../redux/projectSlice.js";
import ProjectCard from "../components/ProjectCard.jsx";
import CreateProjectModal from "../components/CreateProjectModal.jsx";

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [activeSession, setActiveSession] = useState("projects");
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [openModel, setOpenModel] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const dispatch = useDispatch();

  const { userData } = useSelector((state) => state.user);

  const { projects = [], starredProjects = [] } = useSelector(
    (state) => state.project,
  );

  const fetchAllProjects = useCallback(async () => {
    setLoadingProjects(true);
    try {
      const data = await getProjects();
      if (Array.isArray(data)) {
        dispatch(setProjects(data));
      }
    } finally {
      setLoadingProjects(false);
    }
  }, [dispatch]);

  const fetchStarredProjects = useCallback(async () => {
    setLoadingProjects(true);
    try {
      const data = await getStarredProjects();
      if (Array.isArray(data)) {
        dispatch(setProjects(data));
      }
    } finally {
      setLoadingProjects(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (!userData) {
      return;
    }

    if (activeSession === "projects") {
      fetchAllProjects();
    } else if (activeSession === "starred") {
      fetchStarredProjects();
    }
  }, [activeSession, userData, fetchAllProjects, fetchStarredProjects]);

  const handleLogin = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      const data = await login(token);
      dispatch(setUserData(data));
      console.log(data);
    } catch (error) {
      console.error("Login Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!userData) {
    return (
      // Responsive login screen: centered card with mobile-friendly padding.
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-slate-50 px-4 py-8 transition-colors duration-300 dark:bg-[#07070c]">

        <div className="pointer-events-none absolute -top-32 left-1/2 hidden h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-white/[0.05] blur-[120px] dark:block" />

        <div className="relative w-full max-w-sm rounded-2xl border border-slate-200/70 bg-white/80 p-6 text-center shadow-xl shadow-slate-200/50 backdrop-blur-xl sm:p-8 dark:border-white/[0.08] dark:bg-white/[0.03] dark:shadow-black/40">

          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-lg shadow-black/5 dark:border-transparent">
            <span className="text-lg font-bold">AI</span>
          </div>

          <h2 className="mb-2 text-xl text-slate-900 dark:text-white">
            Welcome to codeEditor
          </h2>

          <p className="mb-6 text-[13.5px] leading-relaxed text-slate-500 dark:text-slate-400">
            Sign in to access your projects and continue building.
          </p>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white py-2.5 text-[13.5px] font-medium text-slate-800 shadow-sm transition-colors duration-150 hover:bg-slate-50 disabled:opacity-70 dark:border-transparent dark:bg-white dark:hover:bg-slate-100"
          >
            <FcGoogle />
            {loading ? "signing in..." : "Continue with Google"}
          </button>

          <p className="mt-5 text-[11px] text-slate-400 dark:text-slate-600">
            By continuing you agree to our Terms & Privacy Policy.
          </p>
        </div>
      </div>
    );
  }

  return (
    // Main dashboard: full viewport height with responsive overflow handling.
    <div className="relative flex h-dvh min-h-screen w-full flex-col overflow-hidden bg-slate-50 transition-colors duration-300 dark:bg-[#07070c]">

      <div className="pointer-events-none absolute -top-40 left-1/3 hidden h-[700px] w-[700px] rounded-full bg-white/[0.04] blur-[140px] dark:block" />

      <div className="pointer-events-none absolute right-0 top-1/3 hidden h-[500px] w-[500px] rounded-full bg-white/[0.03] blur-[130px] dark:block" />

      <div className="relative flex min-h-0 flex-1 flex-col">

        <Navbar
          onToggleSidebar={() => setMobileSidebarOpen((v) => !v)}
        />

        <div className="flex min-h-0 flex-1">

          {/* Desktop sidebar: visible only on medium and larger screens. */}
          <div className="hidden shrink-0 md:block">
            <Sidebar
              activeSession={activeSession}
              setActiveSession={setActiveSession}
            />
          </div>

          {/* Mobile sidebar drawer: overlays dashboard without changing layout. */}
          {mobileSidebarOpen && (
            <div className="fixed inset-0 z-50 md:hidden">

              {/* Background overlay closes sidebar on outside click. */}
              <div
                onClick={() => setMobileSidebarOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              />

              {/* Sidebar drawer with responsive width. */}
              <div className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto bg-slate-50 shadow-2xl dark:bg-[#0a0a10]">

                <div className="flex items-center justify-between border-b border-slate-200/70 px-4 py-4 dark:border-white/[0.07]">

                  <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                    Menu
                  </span>

                  <button
                    onClick={() => setMobileSidebarOpen(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06]"
                    aria-label="Close menu"
                  >
                    <X size={19} />
                  </button>

                </div>

                {/* Reusing existing Sidebar component for mobile navigation. */}
                <Sidebar
                  activeSession={activeSession}
                  setActiveSession={setActiveSession}
                />

              </div>
            </div>
          )}

          {/* Main content: responsive padding and independent scrolling. */}
          <main
            className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8
            [scrollbar-width:thin] [scrollbar-color:rgba(100,116,139,0.35)_transparent]
            [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent
            [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300
            [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid
            [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-clip-padding
            hover:[&::-webkit-scrollbar-thumb]:bg-slate-400
            dark:[&::-webkit-scrollbar-thumb]:bg-white/10 dark:hover:[&::-webkit-scrollbar-thumb]:bg-white/20"
          >

            {/* Responsive dashboard heading and create project button. */}
            <div className="mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">

              <div className="min-w-0">
                <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold text-slate-900 sm:text-2xl lg:text-[26px] dark:text-white">
                  Welcome Back, {userData?.name?.split(" ")[0] || "User"}
                  <span>👋</span>
                </h1>

                <p className="mt-1 text-[13px] text-slate-500 sm:text-[13.5px] dark:text-slate-400">
                  Ready to build something amazing today?
                </p>
              </div>

              {/* Full-width button on mobile, auto-width on desktop. */}
              <button
                onClick={() => setOpenModel(true)}
                className="flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-90 sm:w-auto dark:bg-white dark:text-slate-900"
              >
                <Plus size={16} />
                New Project
              </button>

            </div>

            {/* Projects section heading. */}
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-slate-900 sm:text-[16px] dark:text-white">
                {activeSession === "starred"
                  ? "Starred Projects"
                  : "Recent Projects"}
              </h2>
            </div>

            {/* Project loading state. */}
            {loadingProjects ? (

              <div className="flex min-h-75 items-center justify-center">
                <Loader2
                  size={28}
                  className="animate-spin text-slate-400 dark:text-slate-500"
                />
              </div>

            ) : projects?.length == 0 ? (

              // Empty state: scales properly on smaller screens.
              <div className="mb-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/40 px-4 py-12 text-center sm:py-16 dark:border-white/[0.1] dark:bg-white/[0.01]">

                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900/5 dark:bg-white/10">
                  <Folder
                    size={20}
                    className="text-slate-500 dark:text-white"
                  />
                </div>

                <h3 className="mb-1.5 text-[15px] font-semibold text-slate-900 sm:text-[16px] dark:text-white">
                  {activeSession === "starred"
                    ? "No starred projects"
                    : "No Projects yet"}
                </h3>

                <p className="mb-5 max-w-xs text-[13px] text-slate-500 dark:text-slate-400">
                  {activeSession === "starred"
                    ? "Star a project to see it here"
                    : "Create your first project and start building something amazing"}
                </p>

              </div>

            ) : (

              // Responsive project grid:
              // Mobile: 1 column, small tablets: 2, laptops: 3, large screens: 4.
              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 2xl:grid-cols-4">

                {projects.map((p, i) => (
                  <ProjectCard
                    key={p._id || p.id || i}
                    project={p}
                  />
                ))}

              </div>
            )}

          </main>
        </div>
      </div>

      {/* Existing project creation modal remains unchanged. */}
      {openModel && (
        <CreateProjectModal
          open={openModel}
          onClose={() => setOpenModel(false)}
        />
      )}

    </div>
  );
};

export default Dashboard;
