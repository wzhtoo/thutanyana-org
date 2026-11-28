import DOMPurify from 'dompurify';
import ReactMarkdown from 'react-markdown';
export function ContentBody({ content, format = 'html' }: { content: string; format?: string }) {
  if (format === 'markdown')
    return (
      <div className="prose">
        <ReactMarkdown
          urlTransform={(url) => (/^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : '')}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  return (
    <div
      className="prose"
      dangerouslySetInnerHTML={{
        __html: DOMPurify.sanitize(content, {
          USE_PROFILES: { html: true },
          FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe', 'video', 'audio'],
          FORBID_ATTR: ['style', 'srcset'],
        }),
      }}
    />
  );
}
