import type { Meta, StoryObj } from "@storybook/react-vite";
import { EmptyState } from "./empty-state";

const meta = {
  title: "Компоненти/EmptyState",
  component: EmptyState,
  args: {
    title: "Нічого не знайдено",
    text: "Спробуй інший запит або скинь фільтри.",
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAction: Story = {
  render: (args) => (
    <EmptyState {...args}>
      <a className="button button--ghost" href="/projects">
        Усі проєкти
      </a>
    </EmptyState>
  ),
};
