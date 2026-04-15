"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { chapters } from "./Sidebar";

interface ChapterLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  chapterNum: string;
}

export default function ChapterLayout({
  children,
  title,
  subtitle,
  chapterNum,
}: ChapterLayoutProps) {
  const pathname = usePathname();
  const currentIndex = chapters.findIndex((ch) => ch.href === pathname);
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter =
    currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  return (
    <div className="chapter-content max-w-4xl mx-auto">
      {/* Chapter header */}
      <div className="mb-8">
        <div className="text-accent font-mono text-sm mb-2">
          Chapter {chapterNum}
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">{title}</h1>
        <p className="text-gray-400 text-lg">{subtitle}</p>
        <div className="mt-4 h-px bg-gradient-to-r from-accent/50 via-accent-purple/50 to-transparent" />
      </div>

      {/* Content */}
      <div>{children}</div>

      {/* Navigation */}
      <div className="mt-16 pt-8 border-t border-card-border flex justify-between">
        {prevChapter ? (
          <Link
            href={prevChapter.href}
            className="group flex items-center gap-2 text-gray-400 hover:text-accent transition-colors"
          >
            <span className="text-lg group-hover:-translate-x-1 transition-transform">
              &larr;
            </span>
            <div>
              <div className="text-xs text-gray-600">Previous</div>
              <div className="text-sm">{prevChapter.title}</div>
            </div>
          </Link>
        ) : (
          <div />
        )}
        {nextChapter ? (
          <Link
            href={nextChapter.href}
            className="group flex items-center gap-2 text-gray-400 hover:text-accent transition-colors text-right"
          >
            <div>
              <div className="text-xs text-gray-600">Next</div>
              <div className="text-sm">{nextChapter.title}</div>
            </div>
            <span className="text-lg group-hover:translate-x-1 transition-transform">
              &rarr;
            </span>
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}
