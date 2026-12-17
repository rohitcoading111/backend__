import { useEffect, useState } from "react";
import { IoSunnyOutline } from "react-icons/io5";
import { FaRegMoon } from "react-icons/fa";
import { useSelector } from "react-redux";
const Navbar = () => {
  const [isDark, setisDark] = useState(true);
  useEffect(() => {
    if (typeof window == undefined) {
      return;
    }
    const theme = window.localStorage.getItem("theme");
    const dark = theme !== "light";
    document.documentElement.classList.toggle("dark", dark);
    setisDark(dark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setisDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("theme", next ? "dark" : "light");
  };

  const { userData } = useSelector((state) => state.user);
  const name = userData.name || "Guest"
  const initials = name.split(" ").map((w)=>w[0]).join("").slice(0,2).toUpperCase()

  return (
    <div className="w-full h-16 bg-white/70 dark:bg-white/[0.03] backdrop-blur-xl border-b border-slate-200/70 dark:border-white/[0.07] flex items-center px-6 gap-6 font-sans transition-colors duration-300">
      <div className="flex items-center gap-2.5 shrink-0 ">
        <span className="text-slate-900 dark:text-white font-bold text-[17px] tracking-tight">
          VertexAI
        </span>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-2 shrink-0 ">
        <button
          onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors duration-150"
        >
          {isDark ? <IoSunnyOutline size={18} /> : <FaRegMoon size={18} />}
        </button>

        <div className=" relative ml-1 ">
          <button className="flex items-center gap-2 pl-1.5 pr-2 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors duration-150">
           <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 dark:from-slate-200 dark:to-white flex items-center justify-center overflow-hidden ring-1 ring-black/5 dark:ring-white/20">
              <span className="text-[12px] font-semibold text-white dark:text-slate-900">
                {initials}
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
