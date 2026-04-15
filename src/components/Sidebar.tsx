"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const chapters = [
  {
    id: "intro",
    num: "01",
    title: "Introduction",
    subtitle: "Ink + React TUI 概览",
    href: "/chapters/01-introduction",
  },
  {
    id: "setup",
    num: "02",
    title: "Project Setup",
    subtitle: "项目结构与入口",
    href: "/chapters/02-setup",
  },
  {
    id: "utils",
    num: "03",
    title: "Utility Layer",
    subtitle: "API客户端与工具函数",
    href: "/chapters/03-utilities",
  },
  {
    id: "hooks",
    num: "04",
    title: "Custom Hooks",
    subtitle: "自定义 React Hooks",
    href: "/chapters/04-hooks",
  },
  {
    id: "components",
    num: "05",
    title: "Components",
    subtitle: "Ink 组件设计",
    href: "/chapters/05-components",
  },
  {
    id: "app",
    num: "06",
    title: "App Architecture",
    subtitle: "状态管理与键盘交互",
    href: "/chapters/06-app",
  },
  {
    id: "patterns",
    num: "07",
    title: "Advanced Patterns",
    subtitle: "高级模式与架构总结",
    href: "/chapters/07-patterns",
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-72 bg-sidebar-bg border-r border-card-border overflow-y-auto z-10">
      {/* Logo */}
      <Link href="/" className="block p-6 border-b border-card-border">
        <div className="font-mono text-accent font-bold text-lg">
          CRYPTO-TUI
        </div>
        <div className="text-xs text-gray-500 mt-1">
          Ink + React TUI 实战教程
        </div>
      </Link>

      {/* Navigation */}
      <nav className="py-4">
        {chapters.map((ch) => {
          const isActive = pathname === ch.href;
          return (
            <Link
              key={ch.id}
              href={ch.href}
              className={`flex items-start gap-3 px-6 py-3 transition-all group ${
                isActive
                  ? "bg-sidebar-active border-r-2 border-accent text-white"
                  : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
              }`}
            >
              <span
                className={`font-mono text-xs mt-0.5 ${
                  isActive ? "text-accent" : "text-gray-600"
                }`}
              >
                {ch.num}
              </span>
              <div>
                <div
                  className={`text-sm font-medium ${
                    isActive ? "text-white" : ""
                  }`}
                >
                  {ch.title}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {ch.subtitle}
                </div>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-card-border text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
          Built with Next.js + Tailwind
        </div>
      </div>
    </aside>
  );
}

export { chapters };
