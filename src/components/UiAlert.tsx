import type { UiMessage } from '../types';

type UiAlertProps = {
  message: UiMessage | null;
};

export function UiAlert({ message }: UiAlertProps) {
  if (!message) {
    return null;
  }

  return (
    <div className={`ui-alert ui-alert--${message.type}`} role="status">
      {message.text}
    </div>
  );
}
