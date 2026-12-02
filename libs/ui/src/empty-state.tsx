import type { ReactNode } from "react";

export type EmptyStateProps = {
  title: string;
  text: string;
  children?: ReactNode;
};

export function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
