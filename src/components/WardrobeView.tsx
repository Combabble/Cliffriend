import React from 'react';
import { SHOP_ITEMS } from '../data/catalog';
import { CliffAvatarId, ShopItem, StageBackgroundId } from '../types';

interface WardrobeViewProps {
  owned: string[];
  wornAccessories: string[];
  activeAvatar: CliffAvatarId;
  activeBackground: StageBackgroundId;
  onToggleAccessory: (item: ShopItem) => void;
  onSelectAvatar: (id: CliffAvatarId) => void;
  onSelectBackground: (id: StageBackgroundId) => void;
  onGoShop: () => void;
}

export const WardrobeView: React.FC<WardrobeViewProps> = ({
  owned,
  wornAccessories,
  activeAvatar,
  activeBackground,
  onToggleAccessory,
  onSelectAvatar,
  onSelectBackground,
  onGoShop,
}) => {
  const myAccessories = SHOP_ITEMS.filter((i) => i.category === 'accessory' && owned.includes(i.id));
  const myAvatars = SHOP_ITEMS.filter((i) => i.category === 'avatar' && owned.includes(i.id));
  const myBackgrounds = SHOP_ITEMS.filter((i) => i.category === 'background' && owned.includes(i.id));

  return (
    <section className="view on">
      <h2>Wardrobe &amp; Themes</h2>
      <p className="sub">Customize Cliff&apos;s accessories, planet avatar, and stage background.</p>

      <h3>Cliff&apos;s Accessories</h3>
      {myAccessories.length === 0 ? (
        <div className="empty-box">
          No accessories unlocked yet.{' '}
          <button className="btn alt" style={{ marginTop: 10 }} onClick={onGoShop}>
            Visit Shop
          </button>
        </div>
      ) : (
        myAccessories.map((item) => {
          const worn = wornAccessories.includes(item.id);
          return (
            <div key={item.id} className="task item">
              <span className="em">{item.emoji}</span>
              <div className="task-body">
                <span className="t">{item.name}</span>
                <span className="item-desc">{item.description}</span>
              </div>
              <button
                className={`btn${worn ? ' alt' : ''}`}
                onClick={() => onToggleAccessory(item)}
              >
                {worn ? 'Remove' : 'Wear'}
              </button>
            </div>
          );
        })
      )}

      <h3>Cliff Avatars</h3>
      {myAvatars.map((item) => {
        const active = activeAvatar === item.id;
        return (
          <div key={item.id} className="task item">
            <span className="em">{item.emoji}</span>
            <div className="task-body">
              <span className="t">{item.name}</span>
              <span className="item-desc">{item.description}</span>
            </div>
            <button
              className={`btn${active ? ' alt' : ''}`}
              disabled={active}
              onClick={() => onSelectAvatar(item.id as CliffAvatarId)}
            >
              {active ? 'Active' : 'Use'}
            </button>
          </div>
        );
      })}

      <h3>Main Page Backgrounds</h3>
      {myBackgrounds.map((item) => {
        const active = activeBackground === item.id;
        return (
          <div key={item.id} className={`task item${item.isPremium ? ' premium' : ''}`}>
            {item.imageUrl ? (
              <img className="item-thumb" src={item.imageUrl} alt={item.name} />
            ) : (
              <span className="em">{item.emoji}</span>
            )}
            <div className="task-body">
              <div className="item-title-row">
                <span className="t">{item.name}</span>
                {item.isPremium && <span className="premium-badge">✨ PREMIUM</span>}
              </div>
              <span className="item-desc">{item.description}</span>
            </div>
            <button
              className={`btn${active ? ' alt' : ''}`}
              disabled={active}
              onClick={() => onSelectBackground(item.id as StageBackgroundId)}
            >
              {active ? 'Active' : 'Use'}
            </button>
          </div>
        );
      })}
    </section>
  );
};
