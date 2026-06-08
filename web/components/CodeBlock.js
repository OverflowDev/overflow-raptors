export default function CodeBlock({ children }) {
  return (
    <pre className="max-w-full whitespace-pre-wrap break-words rounded-lg border border-white/10 bg-black/50 p-4 text-sm leading-7 text-zinc-50">
      <code className="break-words">{children}</code>
    </pre>
  );
}
