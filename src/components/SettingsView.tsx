import React, { useState } from 'react';
import { AppSettings } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onRefreshQuests: () => void;
  onResetAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onRefreshQuests,
  onResetAll,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section className="view on">
      <h2>Settings</h2>

      <div className="row">
        <span>Appearance</span>
        <div className="seg">
          {(['auto', 'light', 'dark'] as const).map((t) => (
            <button
              key={t}
              className={settings.theme === t ? 'on' : ''}
              onClick={() => onUpdateSettings({ theme: t })}
            >
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="row">
        <span>Planet Spin Speed</span>
        <div className="seg">
          {[
            ['Off', 0],
            ['Slow', 0.5],
            ['Normal', 1],
            ['Fast', 2],
          ].map(([label, val]) => (
            <button
              key={String(label)}
              className={settings.spin === val ? 'on' : ''}
              onClick={() => onUpdateSettings({ spin: val as number })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="row">
        <span>Camera Zoom</span>
        <input
          type="range"
          min={0}
          max={100}
          value={settings.near}
          onChange={(e) => onUpdateSettings({ near: Number(e.target.value) })}
        />
      </div>

      <div className="row">
        <span>Flame Particles</span>
        <div className="seg">
          {[
            ['On', true],
            ['Off', false],
          ].map(([label, val]) => (
            <button
              key={String(label)}
              className={settings.fx === val ? 'on' : ''}
              onClick={() => onUpdateSettings({ fx: val as boolean })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="row">
        <span>Cliff Speech Bubble</span>
        <div className="seg">
          {[
            ['On', true],
            ['Off', false],
          ].map(([label, val]) => (
            <button
              key={String(label)}
              className={settings.talk === val ? 'on' : ''}
              onClick={() => onUpdateSettings({ talk: val as boolean })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <p className="sub" style={{ marginTop: 14 }}>
        Daily quests refresh automatically at 06:00, 15:00, and 21:00.
      </p>

      <div className="row">
        <span>Refresh Quests Now (Demo)</span>
        <button className="btn alt" onClick={onRefreshQuests}>
          Refresh
        </button>
      </div>

      <div className="row">
        <span>Reset All Progress</span>
        <button
          className="btn red"
          onClick={() => {
            if (!confirmReset) {
              setConfirmReset(true);
              setTimeout(() => setConfirmReset(false), 4000);
              return;
            }
            setConfirmReset(false);
            onResetAll();
          }}
        >
          {confirmReset ? 'Tap Again to Confirm' : 'Reset'}
        </button>
      </div>
    </section>
  );
};
