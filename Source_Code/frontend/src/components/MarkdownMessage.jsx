import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * Renders AI response text with full markdown support.
 * Wraps output in .md-body so global CSS applies.
 */
export default function MarkdownMessage({ text }) {
  return (
    <div className="md-body text-sm leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </div>
  );
}
