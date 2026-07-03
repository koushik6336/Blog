import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link,
  Image,
  Code,
  Quote,
  Minus,
  type LucideIcon,
} from 'lucide-react';

interface ToolbarAction {
  icon: LucideIcon;
  label: string;
  prefix: string;
  suffix: string;
  block?: boolean;
}

const actions: ToolbarAction[] = [
  { icon: Bold, label: 'Bold', prefix: '**', suffix: '**' },
  { icon: Italic, label: 'Italic', prefix: '_', suffix: '_' },
  { icon: Heading1, label: 'Heading 1', prefix: '# ', suffix: '', block: true },
  { icon: Heading2, label: 'Heading 2', prefix: '## ', suffix: '', block: true },
  { icon: Heading3, label: 'Heading 3', prefix: '### ', suffix: '', block: true },
  { icon: List, label: 'Bullet List', prefix: '- ', suffix: '', block: true },
  { icon: ListOrdered, label: 'Numbered List', prefix: '1. ', suffix: '', block: true },
  { icon: Quote, label: 'Blockquote', prefix: '> ', suffix: '', block: true },
  { icon: Code, label: 'Code', prefix: '`', suffix: '`' },
  { icon: Link, label: 'Link', prefix: '[', suffix: '](url)' },
  { icon: Image, label: 'Image', prefix: '![alt](', suffix: ')' },
  { icon: Minus, label: 'Divider', prefix: '\n---\n', suffix: '', block: true },
];

interface MarkdownToolbarProps {
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
  onImageUpload?: () => void; // triggered when Image button is clicked
}

export function MarkdownToolbar({ textareaRef, value, onChange, onImageUpload }: MarkdownToolbarProps) {
  const applyAction = (action: ToolbarAction) => {
    // Delegate to file-upload handler if one is provided
    if (action.label === 'Image' && onImageUpload) {
      onImageUpload();
      return;
    }
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.focus();
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    // Trim so markers don't land next to whitespace (e.g. _text _ breaks italic)
    const selectedText = value.slice(start, end).trim();

    let insertion: string;
    let finalSelStart: number;
    let finalSelEnd: number;

    if (action.block && !selectedText) {
      // No selection — insert prefix on current line
      const before = value.slice(0, start);
      const needsNewline = before.length > 0 && !before.endsWith('\n');
      insertion = (needsNewline ? '\n' : '') + action.prefix;
      finalSelStart = start + insertion.length;
      finalSelEnd = finalSelStart;
    } else if (action.block && selectedText.includes('\n')) {
      // Multi-line block selection — prefix every non-empty line
      const lines = selectedText.split('\n');
      const prefixed = lines.map(line => (line.trim() ? action.prefix + line : line)).join('\n');
      const before = value.slice(0, start);
      const needsNewline = before.length > 0 && !before.endsWith('\n');
      insertion = (needsNewline ? '\n' : '') + prefixed;
      finalSelStart = start + (needsNewline ? 1 : 0);
      finalSelEnd = finalSelStart + prefixed.length;
    } else if (selectedText) {
      insertion = action.prefix + selectedText + action.suffix;
      finalSelStart = start + insertion.length;
      finalSelEnd = finalSelStart;
    } else {
      const placeholder = action.label.toLowerCase();
      insertion = action.prefix + placeholder + action.suffix;
      finalSelStart = start + action.prefix.length;
      finalSelEnd = finalSelStart + placeholder.length;
    }

    // Replace the current selection with the insertion.
    // execCommand preserves the browser's native undo stack (Ctrl+Z works).
    textarea.setSelectionRange(start, end);
    const didInsert = document.execCommand('insertText', false, insertion);

    if (!didInsert) {
      // execCommand not available (rare) — fall back to direct mutation
      const newText = value.slice(0, start) + insertion + value.slice(end);
      onChange(newText);
    }

    // Place cursor / selection after insertion
    setTimeout(() => {
      textarea.setSelectionRange(finalSelStart, finalSelEnd);
      textarea.focus();
    }, 0);
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 p-2 bg-gray-50 border border-gray-200 rounded-t-lg border-b-0">
      {actions.map((action, i) => (
        <span key={action.label} className="contents">
          {(i === 2 || i === 5 || i === 8 || i === 10) && (
            <div className="w-px h-5 bg-gray-300 mx-1" />
          )}
          <button
            type="button"
            onClick={() => applyAction(action)}
            title={action.label}
            className="p-1.5 text-gray-500 hover:text-[#1a1a2e] hover:bg-white rounded transition-colors"
          >
            <action.icon className="w-4 h-4" />
          </button>
        </span>
      ))}
    </div>
  );
}
