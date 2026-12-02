import type { Meta, StoryObj } from "@storybook/react-vite";
import { Flash } from "./flash";

const meta = {
  title: "Компоненти/Flash",
  component: Flash,
  args: { notice: "", error: "" },
} satisfies Meta<typeof Flash>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = { args: { notice: "Проєкт «Bun Portfolio» оновлено." } };

export const Error: Story = { args: { error: "Невірний логін або пароль." } };

export const Both: Story = {
  args: { notice: "Налаштування збережено.", error: "Перевір форму." },
};
