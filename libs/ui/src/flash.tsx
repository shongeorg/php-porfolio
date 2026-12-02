import { Icon } from "./icon";

export type FlashProps = {
  notice?: string;
  error?: string;
};

export function Flash({ notice = "", error = "" }: FlashProps) {
  return (
    <>
      {notice ? (
        <div className="flash flash--success" role="status">
          <Icon name="check" />
          <span>{notice}</span>
        </div>
      ) : null}
      {error ? (
        <div className="flash flash--error" role="alert">
          <Icon name="close" />
          <span>{error}</span>
        </div>
      ) : null}
    </>
  );
}
