import React, { useState } from 'react';
import { SHOP_ITEMS } from '../data/catalog';
import { CliffAvatarId, ShopCategory, ShopItem, StageBackgroundId } from '../types';

interface ShopViewProps {
  points: number;
  owned: string[];
  wornAccessories: string[];
  activeAvatar: CliffAvatarId;
  activeBackground: StageBackgroundId;
  onBuy: (item: ShopItem) => void;
  onEquip: (item: ShopItem) => void;
}

const CATEGORIES: { id: ShopCategory; label: string; icon: string }[] = [
  { id: 'accessory', label: 'Accessories', icon: '🕶️' },
  { id: 'avatar', label: 'Avatars', icon: '🌍' },
  { id: 'background', label: 'Backgrounds', icon: '🌌' },
];

export const ShopView: React.FC<ShopViewProps> = ({
  points,
  owned,
  wornAccessories,
  activeAvatar,
  activeBackground,
  onBuy,
  onEquip,
}) => {
  const [cat, setCat] = useState<ShopCategory>('accessory');
  const items = SHOP_ITEMS.filter((i) => i.category === cat);

  const isEquipped = (item: ShopItem) => {
    if (item.category === 'accessory') return wornAccessories.includes(item.id);
    if (item.category === 'avatar') return activeAvatar === item.id;
    return activeBackground === item.id;
  };

  return (
    <section className="view on">
      <h2>Cliff&apos;s Eco-Shop</h2>
      <p className="sub">
        Balance: <strong style={{ color: 'var(--gold)' }}>⭐ {points} pts</strong> — Complete daily
        quests &amp; keep your streak alive to earn faster!
      </p>

      <div className="cat-tabs">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`cat-tab${cat === c.id ? ' on' : ''}`}
            onClick={() => setCat(c.id)}
          >
            <span>{c.icon}</span> {c.label}
          </button>
        ))}
      </div>

      <div>
        {items.map((item) => {
          const isOwned = owned.includes(item.id);
          const equipped = isEquipped(item);
          const canAfford = points >= item.cost;

          return (
            <div key={item.id} className={`task item${item.isPremium ? ' premium' : ''}`}>
              {item.imageUrl ? (
                <img className="item-thumb" src={item.imageUrl} alt={item.name} />
              ) : (
                <span
                  className="em"
                  style={
                    item.previewColor
                      ? {
                          background: item.previewColor,
                          borderRadius: '12px',
                          padding: '4px',
                        }
                      : undefined
                  }
                >
                  {item.emoji}
                </span>
              )}
              <div className="task-body">
                <div className="item-title-row">
                  <span className="t">{item.name}</span>
                  {item.isPremium && <span className="premium-badge">✨ PREMIUM</span>}
                </div>
                <span className="item-desc">{item.description}</span>
              </div>
              {isOwned ? (
                <button
                  className={`btn${equipped ? ' alt' : ''}`}
                  disabled={equipped && item.category !== 'accessory'}
                  onClick={() => onEquip(item)}
                >
                  {equipped ? (item.category === 'accessory' ? 'Wearing' : 'Active') : 'Equip'}
                </button>
              ) : (
                <button
                  className="btn"
                  disabled={!canAfford}
                  onClick={() => onBuy(item)}
                >
                  ⭐ {item.cost}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
