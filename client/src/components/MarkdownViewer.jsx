import React from "react";
import ReactMarkdown from "react-markdown";

export default function MarkdownViewer({ content }) {
  if (!content) return null;

  return (
    <div className="prose prose-invert max-w-none text-left text-gray-300 text-sm leading-relaxed space-y-4">
      <ReactMarkdown
        components={{
          h1: ({ children }) => <h1 className="text-xl font-extrabold text-white mt-4 mb-2">{children}</h1>,
          h2: ({ children }) => <h2 className="text-lg font-bold text-white mt-3 mb-1.5">{children}</h2>,
          h3: ({ children }) => <h3 className="text-base font-bold text-white mt-2 mb-1">{children}</h3>,
          p: ({ children }) => <p className="mb-2 text-gray-300">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
          li: ({ children }) => <li className="text-gray-300">{children}</li>,
          code: ({ children }) => <code className="bg-zinc-900 text-purple-400 px-1 py-0.5 rounded text-xs">{children}</code>
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
