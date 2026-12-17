import { useEffect, useState } from "react";
import { IoSunnyOutline } from "react-icons/io5";
import { FaRegMoon } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { ChevronDown, LogOut } from "lucide-react";
import {logout} from "../features/logout.js"
import { setUserData } from "../redux/userSlice.js";


const Navbar = () => {
  const [isDark, setisDark] = useState(true);
  const dispatch = useDispatch()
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
  const name = userData.name || "Guest";
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const [isMenu, setisMenu] = useState(false);

  const handleLogout = async ()=>{
    await logout();
    dispatch(setUserData(null))
  }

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
          <button
            onClick={() => {
              setisMenu((p) => !p);
            }}
            className="flex items-center gap-2 pl-1.5 pr-2 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors duration-150"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 dark:from-slate-200 dark:to-white flex items-center justify-center overflow-hidden ring-1 ring-black/5 dark:ring-white/20">
              <span className="text-[12px] font-semibold text-white dark:text-slate-900">
                {initials}
              </span>
            </div>
            <span className="text-[13.5px] font-medium text-slate-700 dark:text-slate-200 hidden sm:inline">
              {name}

              <ChevronDown
                size={14}
                className={`text-slate-400 dark:text-slate-500 transition-transform duration-150 ${
                  isMenu ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>

          {isMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white/95 dark:bg-[#12121c]/95 backdrop-blur-xl border border-slate-200 dark:border-white/[0.08] rounded-xl shadow-xl py-1.5 z-50 animate-[fadeIn_0.15s_ease-out]">
                <div className='px-3.5 py-2.5 border-b border-slate-100 dark:border-white/5 flex items-center gap-2.5'>
                   <div className='w-8 h-8 rounded-full bg-linear-to-br from-slate-600 to-slate-700 dark:from-slate-200 dark:to-white flex items-center justify-center shrink-0 ring-1 ring-black/5 dark:ring-white/20'>
                      <span  className="text-[12px] font-semibold text-white dark:text-slate-900">
                        {initials}
                      </span>
                   </div>
                   <div className="min-w-0 ">
                      <p className='text-xs font-medium text-slate-800 dark:text-slate-200 truncate'>
                        {name}
                      </p>
                      <p className='text-xs text-slate-400 dark:text-slate-500 truncate'>
                        {userData?.email}
                      </p>
                   </div>
                  
                </div>
                <button onClick={handleLogout} className='w-full flex justify-center items-center gap-2.5 px-3.5 py-2 text-xs text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors duration-150'>
                      <LogOut size={15}/>
                      Logout
                   </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
