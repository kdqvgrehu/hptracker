interface TactileToastProps {
  message: string | null;
}

export function TactileToast({ message }: TactileToastProps) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 neu-dark-card rounded-full px-4 py-2.5 max-w-[88vw] border border-white/10"
    >
      <span className="text-xs font-medium text-[#f4f6f8] whitespace-nowrap truncate block">
        {message}
      </span>
    </div>
  );
}
