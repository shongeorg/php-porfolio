import { Icon } from "./icon";

export type ThemeToggleProps = {
  theme?: string;
  next?: string;
  csrf?: string;
  action: (formData: FormData) => void | Promise<void>;
};

const ORDER = ["system", "light", "dark"];

export function ThemeToggle({ theme = "system", next = "/", csrf = "", action }: ThemeToggleProps) {
  const upcoming = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length] ?? "system";
  const iconName = theme === "light" ? "sun" : theme === "dark" ? "moon" : "monitor";
  const label = theme === "light" ? "Світла тема" : theme === "dark" ? "Темна тема" : "Системна тема";

  return (
    <form className="theme-toggle" action={action}>
      <input type="hidden" name="_csrf" value={csrf} />
      <input type="hidden" name="next" value={next} />
      <button type="submit" name="theme" value={upcoming} className="icon-button" title={`${label}. Перемкнути на ${upcoming}`}>
        <Icon name={iconName} />
        <span className="visually-hidden">Поточна тема: {label}. Перемкнути</span>
      </button>
    </form>
  );
}
