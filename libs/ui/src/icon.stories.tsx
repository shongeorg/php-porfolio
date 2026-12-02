import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "./icon";

const meta = {
  title: "Компоненти/Icon",
  component: Icon,
  args: { name: "star" },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

const NAMES = [
  "github",
  "arrow",
  "external",
  "sun",
  "moon",
  "monitor",
  "edit",
  "trash",
  "plus",
  "logout",
  "search",
  "star",
  "fork",
  "check",
  "close",
];

export const Single: Story = {};

export const All: Story = {
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1.25rem", fontSize: "1.25rem" }}>
      {NAMES.map((name) => (
        <span key={name} style={{ display: "grid", gap: "0.35rem", justifyItems: "center" }}>
          <Icon name={name} />
          <code style={{ fontSize: "0.75rem" }}>{name}</code>
        </span>
      ))}
    </div>
  ),
};
