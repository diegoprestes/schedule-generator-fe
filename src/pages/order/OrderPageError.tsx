import { CircleAlert } from 'lucide-react';

type OrderPageErrorProps = {
  message: string;
};

function getDisplayLines(message: string): string[] {
  if (message === 'Failed to fetch') {
    return ['Não foi possível conectar ao servidor.', 'Verifique se o servidor está em execução.'];
  }

  return [message];
}

export function OrderPageError({ message }: OrderPageErrorProps) {
  const lines = getDisplayLines(message);

  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-12 print:hidden"
      role="alert"
    >
      <CircleAlert className="text-destructive size-10" aria-hidden="true" />
      <div className="text-destructive flex flex-col items-center gap-1 text-center text-sm">
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}
