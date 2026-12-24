import React from 'react';

interface RingNoteBoxProps {
  title: string;
  icon?: React.ReactNode;
  themeColor?: string;
  spiralCount?: number;
  children: React.ReactNode;
}

/** 朝日新聞ABC予想特集モチーフのリングノート風要点枠 */
export const RingNoteBox: React.FC<RingNoteBoxProps> = ({
  title,
  icon,
  themeColor = '#0f172a',
  spiralCount = 6,
  children,
}) => {
  return (
    <div className="ring-note-box" style={{ ['--chapter-color' as string]: themeColor }}>
      <div className="ring-note-spirals" aria-hidden="true">
        {Array.from({ length: spiralCount }).map((_, idx) => (
          <span key={idx} className="ring-note-spiral" />
        ))}
      </div>
      <div className="ring-note-content">
        <div className="ring-note-header">
          {icon}
          <span>{title}</span>
        </div>
        {children}
      </div>
    </div>
  );
};
