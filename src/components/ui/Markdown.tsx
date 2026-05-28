import { useEffect, useMemo, useRef } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MarkdownProps {
  content: string;
  className?: string;
}

// Configure marked for GFM with sensible defaults.
marked.setOptions({
  gfm: true,
  breaks: true,
});

export default function Markdown({ content, className }: MarkdownProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const html = useMemo(() => {
    try {
      const raw = marked.parse(content || '', { async: false }) as string;
      return DOMPurify.sanitize(raw, { ADD_ATTR: ['target', 'rel'] });
    } catch {
      return '';
    }
  }, [content]);

  // Decorate code blocks: add a header bar with language label and copy button.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const blocks = container.querySelectorAll('pre > code');
    blocks.forEach((codeEl) => {
      const pre = codeEl.parentElement as HTMLElement | null;
      if (!pre || pre.dataset.enhanced === 'true') return;
      pre.dataset.enhanced = 'true';

      // Detect language from class like `language-javascript`.
      const langClass = Array.from(codeEl.classList).find((c) => c.startsWith('language-'));
      const lang = langClass ? langClass.replace('language-', '') : 'code';

      // Wrapper around <pre> for header.
      const wrapper = document.createElement('div');
      wrapper.className = 'md-code-wrapper';

      const header = document.createElement('div');
      header.className = 'md-code-header';

      const label = document.createElement('span');
      label.className = 'md-code-lang';
      label.textContent = lang;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'md-code-copy';
      btn.setAttribute('aria-label', 'Copy code');
      btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Copy</span>`;

      btn.addEventListener('click', async () => {
        const text = (codeEl as HTMLElement).innerText;
        try {
          await navigator.clipboard.writeText(text);
          btn.classList.add('is-copied');
          btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>Copied</span>`;
          window.setTimeout(() => {
            btn.classList.remove('is-copied');
            btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>Copy</span>`;
          }, 1600);
        } catch {
          // ignore
        }
      });

      header.appendChild(label);
      header.appendChild(btn);

      // Insert wrapper before <pre> and move <pre> inside.
      pre.parentElement?.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);
    });

    // External links open in new tab.
    container.querySelectorAll('a[href^="http"]').forEach((a) => {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    });
  }, [html]);

  // Suppress unused import warning by referencing icons (used in inline svg above).
  void Copy;
  void Check;

  return (
    <div
      ref={containerRef}
      className={cn('markdown-body', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
