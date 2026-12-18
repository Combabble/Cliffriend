import React from 'react';
import { getStreakLabel, getStreakMultiplier, STREAK_TIERS } from '../data/catalog';
import { DayLog } from '../types';
import { getDayString } from '../utils/storage';

interface RecapViewProps {
  weeklyLogs: Record<string, DayLog>;
  streak: number;
  totalPoints: number;
}

export const RecapView: React.FC<RecapViewProps> = ({ weeklyLogs, streak, totalPoints }) => {
  const days = Array.from({ length: 7 }, (_, idx) => {
    const offset = 6 - idx;
    const dateStr = getDayString(offset);
    const d = new Date(Date.now() - offset * 86400000);
    const shortLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    const log = weeklyLogs[dateStr] || {
      date: dateStr,
      questsDone: 0,
      pointsEarned: 0,
      co2Kg: 0,
      waterL: 0,
    };
    return { ...log, shortLabel };
  });

  const weekQuests = days.reduce((s, d) => s + d.questsDone, 0);
  const weekPoints = days.reduce((s, d) => s + d.pointsEarned, 0);
  const weekCo2 = days.reduce((s, d) => s + d.co2Kg, 0);
  const weekWater = days.reduce((s, d) => s + d.waterL, 0);
  const maxQuests = Math.max(3, ...days.map((d) => d.questsDone));
  const multiplier = getStreakMultiplier(streak);
  const tierLabel = getStreakLabel(streak);

  return (
    <section className="view on">
      <h2>Weekly Eco-Recap</h2>
      <p className="sub">Your last 7 days of cooling Cliff down &amp; building green habits.</p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-val">✅ {weekQuests}</div>
          <div className="stat-lbl">Quests Done</div>
        </div>
        <div className="stat-card">
          <div className="stat-val">⭐ {weekPoints}</div>
          <div className="stat-lbl">Week Points</div>
        </div>
        <div className="stat-card eco">
          <div className="stat-val">🌿 {weekCo2.toFixed(1)} kg</div>
          <div className="stat-lbl">CO₂ Avoided</div>
        </div>
        <div className="stat-card water">
          <div className="stat-val">💧 {Math.round(weekWater)} L</div>
          <div className="stat-lbl">Water Saved</div>
        </div>
      </div>

      <div className="card-box">
        <div className="card-title">7-Day Quest Activity</div>
        <div className="bar-chart">
          {days.map((d) => {
            const pct = Math.round((d.questsDone / maxQuests) * 100);
            return (
              <div key={d.date} className="bar-col">
                <div className="bar-num">{d.questsDone > 0 ? d.questsDone : ''}</div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ height: `${Math.max(d.questsDone > 0 ? 12 : 4, pct)}%` }}
                  />
                </div>
                <div className="bar-day">{d.shortLabel}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card-box">
        <div className="card-title">
          Streak Multiplier: <span style={{ color: 'var(--gold)' }}>{multiplier}x</span>
        </div>
        <p className="sub" style={{ margin: '4px 0 10px' }}>
          Current Streak: <strong>🔥 {streak} days</strong> ({tierLabel}) • Lifetime:{' '}
          <strong>⭐ {totalPoints}</strong>
        </p>
        <div className="tier-list">
          {[...STREAK_TIERS].reverse().map((tier) => {
            const unlocked = streak >= tier.minDays;
            return (
              <div key={tier.minDays} className={`tier-row${unlocked ? ' unlocked' : ''}`}>
                <span>{tier.minDays === 0 ? 'Day 0+' : `${tier.minDays}+ Day Streak`}</span>
                <strong>{tier.label}</strong>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
