import { useEffect, useState } from "react";

const ThemeToggle = ({ className = "" }) => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme) {
        return savedTheme === "dark";
      }
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-label="Toggle Theme"
      className={`relative p-2 rounded-xl border border-gray-200 dark:border-gray-700/80 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-amber-400 transition-all cursor-pointer shadow-2xs flex items-center justify-center shrink-0 ${className}`}
    >
      {isDark ? (
        <span className="text-base leading-none select-none transform hover:rotate-45 transition-transform duration-200">
          ☀️
        </span>
      ) : (
        <span className="text-base leading-none select-none transform hover:-rotate-12 transition-transform duration-200">
          🌙
        </span>
      )}
    </button>
  );
};

export default ThemeToggle;

