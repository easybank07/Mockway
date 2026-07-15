import React from "react";
import katex from "katex";

interface MathRendererProps {
  text: string;
  className?: string;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ text, className = "" }) => {
  if (!text) return null;

  try {
    // Split by block math $$
    const blockParts = text.split(/\$\$/g);
    
    const renderedElements = blockParts.map((blockPart, bIdx) => {
      // Odd indices are block math expressions
      if (bIdx % 2 === 1) {
        try {
          const html = katex.renderToString(blockPart, {
            displayMode: true,
            throwOnError: false,
          });
          return (
            <div
              key={`block-${bIdx}`}
              className="my-3 overflow-x-auto text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch (err) {
          console.error("KaTeX block error:", err);
          return <pre key={`block-err-${bIdx}`} className="text-rose-500 font-mono text-xs">{"$$" + blockPart + "$$"}</pre>;
        }
      }

      // Even indices are ordinary text (which might contain inline math $)
      const inlineParts = blockPart.split(/\$/g);
      
      const inlineElements = inlineParts.map((inlinePart, iIdx) => {
        // Odd indices are inline math expressions
        if (iIdx % 2 === 1) {
          try {
            const html = katex.renderToString(inlinePart, {
              displayMode: false,
              throwOnError: false,
            });
            return (
              <span
                key={`inline-${bIdx}-${iIdx}`}
                className="inline-block mx-1"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch (err) {
            console.error("KaTeX inline error:", err);
            return <span key={`inline-err-${bIdx}-${iIdx}`} className="text-rose-500 font-mono text-xs">{"$" + inlinePart + "$"}</span>;
          }
        }

        // Even indices are ordinary text - we can render it directly.
        // If there are HTML tags like <b>, <br/>, or <img/> inside the text, 
        // we can render them via dangerouslySetInnerHTML to keep the layout formatting intact.
        if (/<[a-z/][^>]*>/i.test(inlinePart)) {
          return (
            <span
              key={`text-html-${bIdx}-${iIdx}`}
              dangerouslySetInnerHTML={{ __html: inlinePart }}
            />
          );
        }

        return <span key={`text-plain-${bIdx}-${iIdx}`}>{inlinePart}</span>;
      });

      return <span key={`text-block-${bIdx}`}>{inlineElements}</span>;
    });

    return <div className={`prose dark:prose-invert max-w-none text-xs leading-relaxed ${className}`}>{renderedElements}</div>;
  } catch (err) {
    console.error("Failed to parse math content", err);
    return <div className={className} dangerouslySetInnerHTML={{ __html: text }} />;
  }
};
