
import React, { useState } from 'react';
import { ClipboardIcon, CheckCircleIcon } from '../constants';

interface CodeBlockProps {
  content: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ content }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-800 rounded-lg relative group">
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 p-1.5 bg-slate-700 rounded-md text-slate-400 hover:text-white hover:bg-slate-600 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        {copied ? (
          <CheckCircleIcon className="w-5 h-5 text-green-400" />
        ) : (
          <ClipboardIcon className="w-5 h-5" />
        )}
      </button>
      <pre className="p-4 text-sm text-slate-200 overflow-x-auto rounded-lg">
        <code>{content}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
