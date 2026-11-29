import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

type Props = {
  children: ReactNode;
};
type Theme = "light" | "dark";

interface ITHEME {
  theme: Theme;
  setTheme: Dispatch<SetStateAction<Theme>>;
}

const ThemeProvider = createContext<null | ITHEME>(null);

export default function ThemeContext({ children }: Props) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    else return "dark";
  });

  useEffect(() => {
    if (theme === "light" || theme === "dark")
      document.documentElement.dataset.theme = theme;
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return <ThemeProvider value={value}>{children}</ThemeProvider>;
}

export const useTheme = (): ITHEME => {
  const context = useContext(ThemeProvider);
  if (!context) throw Error("Error to load context");
  return context;
};
