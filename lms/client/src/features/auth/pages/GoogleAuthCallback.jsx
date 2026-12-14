import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import authService from "../services/authService";
import { setGoogleAuth } from "../authSlices/authSlice.js";
import { getDashboardPath } from "../utils/getDashboardPath.js";

function GoogleAuthCallback() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [selectedRole, setSelectedRole] = useState("STUDENT");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectToDashboard = (authData) => {
    const response = authData?.data ?? authData;

    if (!response?.user || !response?.accessToken) {
      throw new Error("Google authentication response is incomplete.");
    }

    // 1. Redux store mein user + accessToken save karo
    dispatch(
      setGoogleAuth({
        user: response.user,
        accessToken: response.accessToken,
      })
    );

    // 2. Role/user ke hisaab se dashboard path par redirect karo
    const dashboardPath = getDashboardPath(response.user);
    navigate(dashboardPath, { replace: true });
  };

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setError("");

    try {
      const result = await authService.googleLogin({ role: selectedRole });
      redirectToDashboard(result);
    } catch (err) {
      if (err?.code === "auth/popup-closed-by-user") {
        setError("Sign-in cancelled.");
      } else {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Google login failed. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
        <h1 className="text-2xl font-bold">Continue with Google</h1>
        <p className="mt-2 text-sm text-neutral-400">
          Select your role and sign in to go to your dashboard.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {[
            { value: "STUDENT", label: "Student" },
            { value: "INSTRUCTOR", label: "Instructor" },
          ].map((role) => (
            <button
              key={role.value}
              type="button"
              aria-pressed={selectedRole === role.value}
              onClick={() => setSelectedRole(role.value)}
              className={`rounded-xl border px-4 py-3 font-semibold ${
                selectedRole === role.value
                  ? "border-indigo-400 bg-indigo-500/20 text-white"
                  : "border-white/10 text-neutral-300"
              }`}
            >
              {role.label}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-400">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isSubmitting}
          className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-60"
        >
          {isSubmitting ? "Redirecting to dashboard..." : "Continue with Google"}
        </button>
      </div>
    </div>
  );
}

export default GoogleAuthCallback;