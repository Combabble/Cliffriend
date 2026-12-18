import React from 'react';
import { AppSettings, CliffAvatarId, EcoQuest, StageBackgroundId } from '../types';
import { mixHex } from '../utils/storage';
import { CliffCanvas } from './CliffCanvas';

interface HomeViewProps {
  quests: EcoQuest[];
  done: Record<number, boolean>;
  progress: number;
  multiplier: number;
  speech: string;
  showSpeech: boolean;
  nextRefreshText: string;
  avatar: CliffAvatarId;
  background: StageBackgroundId;
  wornAccessories: string[];
  settings: AppSettings;
  onTapCliff: () => void;
  onCompleteQuest: (id: number) => void;
}

const DARK_BACKGROUNDS = new Set<StageBackgroundId>([
  'cosmos',
  'aurora',
  'forest',
  'ocean',
  'volcano',
  'starry_galaxy',
  'underwater_deep',
]);

function getStageStyle(bg: StageBackgroundId, progress: number): React.CSSProperties {
  switch (bg) {
    case 'cosmos':
      return {
        background:
          'radial-gradient(circle at 20% 20%, rgba(124, 58, 237, 0.35), transparent 45%), radial-gradient(circle at 80% 30%, rgba(56, 189, 248, 0.25), transparent 45%), linear-gradient(180deg, #0b1026 0%, #1b1e4b 100%)',
        color: '#f1f5f9',
      };
    case 'aurora':
      return {
        background:
          'radial-gradient(circle at 30% 15%, rgba(52, 211, 153, 0.45), transparent 55%), radial-gradient(circle at 75% 25%, rgba(56, 189, 248, 0.4), transparent 50%), linear-gradient(180deg, #071926 0%, #0f3443 100%)',
        color: '#ecfdf5',
      };
    case 'forest':
      return {
        background: 'linear-gradient(180deg, #1b4332 0%, #2d6a4f 55%, #52b788 100%)',
        color: '#f0fdf4',
      };
    case 'ocean':
      return {
        background:
          'radial-gradient(circle at 50% 0%, rgba(125, 211, 252, 0.4), transparent 60%), linear-gradient(180deg, #0369a1 0%, #0284c7 45%, #0d9488 100%)',
        color: '#f0f9ff',
      };
    case 'volcano':
      return {
        background:
          'radial-gradient(circle at 50% 90%, rgba(249, 115, 22, 0.45), transparent 55%), linear-gradient(180deg, #1c1917 0%, #450a0a 60%, #7c2d12 100%)',
        color: '#fef2f2',
      };
    case 'sunset':
      return {
        background: 'linear-gradient(180deg, #ff758c 0%, #ff7eb3 40%, #ffd194 100%)',
        color: '#3b1c2a',
      };
    case 'cherry':
      return {
        background:
          'radial-gradient(circle at 80% 15%, rgba(255, 255, 255, 0.55), transparent 45%), linear-gradient(180deg, #fbcfe8 0%, #fce7f3 55%, #fff1f2 100%)',
        color: '#4a1d36',
      };
    case 'glacier':
      return {
        background: 'linear-gradient(180deg, #bae6fd 0%, #e0f2fe 55%, #f8fafc 100%)',
        color: '#0c4a6e',
      };
    case 'meadow':
      return {
        background: 'linear-gradient(180deg, #bae6fd 0%, #d9f99d 55%, #a7f3d0 100%)',
        color: '#14532d',
      };
    case 'starry_galaxy':
      return {
        backgroundImage:
          'linear-gradient(180deg, rgba(10, 12, 28, 0.25), rgba(10, 12, 28, 0.55)), url(/backgrounds/StarryGalaxy.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#f8fafc',
      };
    case 'underwater_deep':
      return {
        backgroundImage:
          'linear-gradient(180deg, rgba(6, 40, 61, 0.2), rgba(6, 40, 61, 0.5)), url(/backgrounds/underwater.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#f0f9ff',
      };
    case 'winxp_bliss':
      return {
        backgroundImage:
          'linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(0, 0, 0, 0.28)), url(/backgrounds/WinXP.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#ffffff',
        textShadow: '0 1px 4px rgba(0, 0, 0, 0.55)',
      };
    case 'sky':
    default:
      return {
        background: `linear-gradient(180deg, ${mixHex('#d8f3ff', '#ffc9a8', progress)}, ${mixHex('#f2fbff', '#ffe3d2', progress)})`,
        color: '#3c3c3c',
      };
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  quests,
  done,
  progress,
  multiplier,
  speech,
  showSpeech,
  nextRefreshText,
  avatar,
  background,
  wornAccessories,
  settings,
  onTapCliff,
  onCompleteQuest,
}) => {
  const completedCount = quests.filter((q) => done[q.id]).length;
  const hpPercent = Math.round(progress * 100);
  const tempC = (42 - progress * 27).toFixed(1);
  const isDarkStage = DARK_BACKGROUNDS.has(background);

  return (
    <section className="view on">
      <div className={`stage bg-${background}`} style={getStageStyle(background, progress)}>
        {showSpeech && (
          <div className="bubble" onClick={onTapCliff} role="button" tabIndex={0}>
            {speech}
          </div>
        )}

        <CliffCanvas
          progress={progress}
          avatar={avatar}
          wornAccessories={wornAccessories}
          settings={settings}
          onTap={onTapCliff}
        />

        <div className="bar">
          <i
            style={{
              width: `${Math.max(5, progress * 100)}%`,
              background: mixHex('#58cc02', '#ff5b37', progress),
            }}
          />
        </div>
        <div className="barlab" style={{ color: isDarkStage ? '#e2e8f0' : undefined }}>
          Cliff&apos;s HP: <strong>{hpPercent}%</strong> ({completedCount}/{quests.length} quests) • Core:{' '}
          <strong>{tempC}°C</strong>
        </div>
        <div className="next" style={{ color: isDarkStage ? '#cbd5e1' : undefined }}>
          {nextRefreshText}
        </div>
      </div>

      <div className="section-head">
        <h2>Daily Eco-Quests</h2>
        {multiplier > 1 && <span className="mult-badge">{multiplier}x Streak Bonus</span>}
      </div>

      <div className="quest-list">
        {quests.map((q) => {
          const isDone = !!done[q.id];
          const pts = Math.round(q.basePoints * multiplier);
          return (
            <div key={q.id} className={`task${isDone ? ' done' : ''}`}>
              <button
                className="chk"
                aria-label={`Complete ${q.title}`}
                onClick={() => onCompleteQuest(q.id)}
              >
                {isDone ? '✓' : ''}
              </button>
              <div className="task-body">
                <span className="t">{q.title}</span>
                <div className="task-meta">
                  {q.co2Kg > 0 && <span className="eco-chip">-{q.co2Kg} kg CO₂</span>}
                  {q.waterL > 0 && <span className="eco-chip water">{q.waterL}L water</span>}
                </div>
              </div>
              <span className="pts">+{pts}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
