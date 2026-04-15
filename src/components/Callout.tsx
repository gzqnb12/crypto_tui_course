interface CalloutProps {
  type: "info" | "tip" | "warning" | "pattern";
  title?: string;
  children: React.ReactNode;
}

const icons = {
  info: "💡",
  tip: "✅",
  warning: "⚠️",
  pattern: "🧩",
};

const titles = {
  info: "Info",
  tip: "Tip",
  warning: "Warning",
  pattern: "Pattern",
};

export default function Callout({ type, title, children }: CalloutProps) {
  return (
    <div className={`callout callout-${type}`}>
      <div className="flex items-center gap-2 font-semibold mb-1">
        <span>{icons[type]}</span>
        <span>{title || titles[type]}</span>
      </div>
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  );
}
