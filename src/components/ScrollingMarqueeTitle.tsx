import React, { useState, useEffect, useRef } from 'react';

interface ScrollingMarqueeTitleProps {
  title: string;
  isDarkTheme?: boolean;
}

export const ScrollingMarqueeTitle: React.FC<ScrollingMarqueeTitleProps> = ({
  title,
  isDarkTheme = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    const checkOverflow = () => {
      if (containerRef.current && textRef.current) {
        // Scroll if text is wider than container OR length is long (>18 chars)
        setShouldScroll(
          textRef.current.scrollWidth > containerRef.current.clientWidth || title.length > 18
        );
      } else {
        setShouldScroll(title.length > 18);
      }
    };

    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [title]);

  if (shouldScroll) {
    return (
      <div
        ref={containerRef}
        className="w-full max-w-[280px] xs:max-w-[340px] sm:max-w-[460px] overflow-hidden whitespace-nowrap relative mx-auto my-1 py-0.5 marquee-mask"
      >
        <div className="inline-flex animate-marquee whitespace-nowrap">
          <span className={`text-xl sm:text-2xl font-light tracking-wider uppercase px-4 ${isDarkTheme ? 'text-white' : 'text-zinc-800'}`}>
            {title} &bull;
          </span>
          <span className={`text-xl sm:text-2xl font-light tracking-wider uppercase px-4 ${isDarkTheme ? 'text-white' : 'text-zinc-800'}`}>
            {title} &bull;
          </span>
          <span className={`text-xl sm:text-2xl font-light tracking-wider uppercase px-4 ${isDarkTheme ? 'text-white' : 'text-zinc-800'}`}>
            {title} &bull;
          </span>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="max-w-[280px] xs:max-w-[340px] sm:max-w-[460px] mx-auto text-center my-1 py-0.5">
      <span
        ref={textRef}
        className={`text-xl sm:text-2xl font-light tracking-[0.15em] uppercase ${isDarkTheme ? 'text-white' : 'text-zinc-800'}`}
      >
        {title}
      </span>
    </div>
  );
};
