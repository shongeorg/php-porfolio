import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatCard } from "./stat-card";

const meta = {
  title: "Компоненти/StatCard",
  component: StatCard,
  args: { label: "Усього проєктів", value: 108, hint: "у базі" },
} satisfies Meta<typeof StatCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LargeValue: Story = { args: { value: 12500 } };

export const TextValue: Story = { args: { label: "Сервер", value: "Node 24", hint: "runtime" } };
