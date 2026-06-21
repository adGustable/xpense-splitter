import { useHints } from '../context/HintsContext';

interface Props {
  level?: 2 | 3;
  tip: string;
  className?: string;
  headingClassName?: string;
  children: React.ReactNode;
}

export function SectionHeading({ level = 2, tip, className, headingClassName, children }: Props) {
  const hintsEnabled = useHints();
  const Tag = level === 2 ? 'h2' : 'h3';
  return (
    <div className={`relative group inline-flex items-center gap-1.5 ${className ?? ''}`}>
      <Tag className={headingClassName}>{children}</Tag>
      {hintsEnabled && (
        <>
          <span className="text-gray-300 dark:text-gray-600 text-xs cursor-default select-none">ⓘ</span>
          <div className="pointer-events-none absolute left-0 top-full z-20 mt-2 w-60 rounded-lg bg-gray-800 px-3 py-2 text-xs leading-relaxed text-gray-100 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            {tip}
            <div className="absolute -top-1.5 left-4 border-4 border-transparent border-b-gray-800" />
          </div>
        </>
      )}
    </div>
  );
}
