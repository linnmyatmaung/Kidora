import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { getTheme, setTheme } from "@/lib/storage";

export default function ThemeToggle() {
  const [theme, setThemeState] = useState<"light" | "dark">("light");

  useEffect(() => {
    const stored = getTheme();
    setThemeState(stored);
    setTheme(stored);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setThemeState(next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={theme === "dark"}
      className="surface flex w-full items-center justify-between p-4 text-left"
    >
      <span className="flex items-center gap-2 font-bold">
        {theme === "dark" ? <Moon className="size-5" /> : <Sun className="size-5" />}
        Dark mode
      </span>
      <span
        className={`relative h-7 w-12 rounded-full transition-colors ${
          theme === "dark" ? "bg-primary" : "bg-secondary"
        }`}
      >
        <span
          className={`absolute top-1 size-5 rounded-full bg-card shadow transition-all ${
            theme === "dark" ? "left-6" : "left-1"
          }`}
        />
      </span>
    </button>
  );
}
