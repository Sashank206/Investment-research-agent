import React from "react";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-900 bg-zinc-950/20 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-gray-500">
          &copy; {new Date().getFullYear()} Altuni AI Labs × InsideIIM. All rights reserved.
        </p>
        <div className="flex gap-4">
          <span className="text-xs text-gray-600">Institutional Grade Research Agent</span>
          <span className="text-xs text-gray-600">•</span>
          <span className="text-xs text-gray-600">Powered by Gemini Pro</span>
        </div>
      </div>
    </footer>
  );
}
