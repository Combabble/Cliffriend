import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Download, Home, Settings, Shirt, ShoppingBag } from 'lucide-react';
import { HomeView } from './components/HomeView';
import { RecapView } from './components/RecapView';
import { SettingsView } from './components/SettingsView';
import { ShopView } from './components/ShopView';
import { WardrobeView } from './components/WardrobeView';
import { CLIFF_DIALOGUE, getStreakMultiplier, pickDailyQuests, SHOP_ITEMS } from './data/catalog';
import {
  AppSettings,
  AppState,
  CliffAvatarId,
  ShopItem,
  StageBackgroundId,
  TabView,
} from './types';
import {
  createInitialState,
  getCurrentPeriodKey,
  getDayString,
  getNextBoundary,
  loadState,
  saveState,
} from './utils/storage';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function pickDialogue(progress: number, prev: string): string {
  const pool =
    progress < 0.34
      ? CLIFF_DIALOGUE.bad
      : progress < 1
      ? CLIFF_DIALOGUE.mid
      : CLIFF_DIALOGUE.ok;
  let next = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && next === prev) {
    next = pool[(pool.indexOf(next) + 1) % pool.length];
  }
  return next;
}

export const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => loadState());
  const [tab, setTab] = useState<TabView>('home');
  const [speech, setSpeech] = useState<string>(() => pickDialogue(0, ''));
  const [toastMsg, setToastMsg] = useState<string>('');
  const [toastOpen, setToastOpen] = useState(false);
  const [nextRefreshText, setNextRefreshText] = useState('');
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    );
  });
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastOpen(false), 2000);
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallPrompt(null);
      setIsStandalone(true);
      setShowInstallHelp(false);
      showToast('Cliffriend added to your home screen! 🎉');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [showToast]);

  const handleInstallClick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
      return;
    }
    setShowInstallHelp(true);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'auto') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', state.settings.theme);
    }
  }, [state.settings.theme]);

  const progress = useMemo(() => {
    const total = state.quests.length;
    if (!total) return 0;
    const doneCount = state.quests.filter((q) => state.done[q.id]).length;
    return doneCount / total;
  }, [state.quests, state.done]);

  const activeStreak = useMemo(() => {
    const today = getDayString(0);
    const yesterday = getDayString(1);
    return state.lastFullDate === today || state.lastFullDate === yesterday ? state.streak : 0;
  }, [state.lastFullDate, state.streak]);

  const multiplier = useMemo(() => getStreakMultiplier(activeStreak), [activeStreak]);
  const level = Math.floor(state.totalPoints / 100) + 1;

  // Periodic quest refresh & countdown
  useEffect(() => {
    const updateClock = () => {
      const currentPeriod = getCurrentPeriodKey();
      setState((prev) => {
        if (prev.periodKey !== currentPeriod) {
          showToast('New eco-quests arrived!');
          setSpeech(pickDialogue(0, ''));
          return {
            ...prev,
            periodKey: currentPeriod,
            quests: pickDailyQuests(5),
            done: {},
            fullClearBonusClaimed: false,
          };
        }
        return prev;
      });

      const next = getNextBoundary();
      const mins = Math.max(0, Math.round((next.getTime() - Date.now()) / 60000));
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      const hh = String(next.getHours()).padStart(2, '0');
      setNextRefreshText(
        `Next quests at ${hh}:00 (${h > 0 ? `${h}h ` : ''}${m}m left)`
      );
    };

    updateClock();
    const id = window.setInterval(updateClock, 20000);
    return () => window.clearInterval(id);
  }, [showToast]);

  const handleTapCliff = useCallback(() => {
    setSpeech((prev) => pickDialogue(progress, prev));
  }, [progress]);

  const handleCompleteQuest = (id: number) => {
    const quest = state.quests.find((q) => q.id === id);
    if (!quest || state.done[id]) return;

    const earnedBase = Math.round(quest.basePoints * multiplier);
    const nextDone = { ...state.done, [id]: true };
    const allDone = state.quests.length > 0 && state.quests.every((q) => nextDone[q.id]);
    const bonusPts = allDone && !state.fullClearBonusClaimed ? Math.round(20 * multiplier) : 0;
    const totalEarned = earnedBase + bonusPts;

    const today = getDayString(0);
    const yesterday = getDayString(1);
    const nextStreak =
      allDone && !state.fullClearBonusClaimed
        ? state.lastFullDate === yesterday
          ? state.streak + 1
          : state.lastFullDate === today
          ? state.streak
          : 1
        : state.streak;

    const prevLog = state.weeklyLogs[today] || {
      date: today,
      questsDone: 0,
      pointsEarned: 0,
      co2Kg: 0,
      waterL: 0,
    };

    const nextProgress =
      state.quests.length > 0
        ? state.quests.filter((q) => nextDone[q.id]).length / state.quests.length
        : 0;

    setState((prev) => ({
      ...prev,
      done: nextDone,
      points: prev.points + totalEarned,
      totalPoints: prev.totalPoints + totalEarned,
      streak: nextStreak,
      lastFullDate: allDone && !prev.fullClearBonusClaimed ? today : prev.lastFullDate,
      fullClearBonusClaimed: prev.fullClearBonusClaimed || allDone,
      weeklyLogs: {
        ...prev.weeklyLogs,
        [today]: {
          date: today,
          questsDone: prevLog.questsDone + 1,
          pointsEarned: prevLog.pointsEarned + totalEarned,
          co2Kg: Number((prevLog.co2Kg + quest.co2Kg).toFixed(2)),
          waterL: prevLog.waterL + quest.waterL,
        },
      },
    }));

    setSpeech(pickDialogue(nextProgress, speech));
    showToast(
      bonusPts > 0
        ? `All quests complete! +${totalEarned} pts 🎉`
        : `+${totalEarned} pts ⭐`
    );
  };

  const toggleAccessory = (item: ShopItem, forceOn?: boolean) => {
    setState((prev) => {
      const isWorn = prev.wornAccessories.includes(item.id);
      const shouldWear = forceOn !== undefined ? forceOn : !isWorn;
      let nextWorn = prev.wornAccessories;
      if (shouldWear) {
        if (item.slot) {
          nextWorn = nextWorn.filter((id) => {
            const other = SHOP_ITEMS.find((s) => s.id === id);
            return !(other && other.slot === item.slot);
          });
        }
        if (!nextWorn.includes(item.id)) nextWorn = [...nextWorn, item.id];
      } else {
        nextWorn = nextWorn.filter((id) => id !== item.id);
      }
      return { ...prev, wornAccessories: nextWorn };
    });
  };

  const handleBuy = (item: ShopItem) => {
    if (state.owned.includes(item.id) || state.points < item.cost) return;
    setState((prev) => {
      const next: AppState = {
        ...prev,
        points: prev.points - item.cost,
        owned: [...prev.owned, item.id],
      };
      if (item.category === 'avatar') {
        next.activeAvatar = item.id as CliffAvatarId;
      } else if (item.category === 'background') {
        next.activeBackground = item.id as StageBackgroundId;
      }
      return next;
    });
    if (item.category === 'accessory') {
      toggleAccessory(item, true);
    }
    showToast(`Unlocked ${item.name}!`);
    setSpeech(`Whoa! ${item.name} looks awesome, don't you think? 😎`);
  };

  const handleEquip = (item: ShopItem) => {
    if (item.category === 'accessory') {
      toggleAccessory(item);
    } else if (item.category === 'avatar') {
      setState((prev) => ({ ...prev, activeAvatar: item.id as CliffAvatarId }));
      showToast(`Equipped ${item.name} avatar!`);
    } else if (item.category === 'background') {
      setState((prev) => ({ ...prev, activeBackground: item.id as StageBackgroundId }));
      showToast(`Equipped ${item.name} background!`);
    }
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const handleRefreshQuests = () => {
    setState((prev) => ({
      ...prev,
      quests: pickDailyQuests(5),
      done: {},
      fullClearBonusClaimed: false,
    }));
    setSpeech(pickDialogue(0, ''));
    showToast('New eco-quests loaded!');
  };

  const handleResetAll = () => {
    const fresh = createInitialState();
    setState(fresh);
    setSpeech(pickDialogue(0, ''));
    showToast('Progress reset');
  };

  return (
    <>
      <main className="app">
        <div className="top">
          <div className="pill brand">
            Cliffriend <span className="beta">ECO</span>
          </div>
          <div className="pill">
            <span>🔥 {activeStreak}</span>
            <span>⭐ {state.points}</span>
            <span>Lv.{level}</span>
          </div>
        </div>

        {!isStandalone && (
          <div className="install-bar">
            <span>Use Cliffriend like a mobile app</span>
            <button className="install-btn" onClick={handleInstallClick}>
              <Download size={15} />
              Ana ekrana ekle
            </button>
          </div>
        )}

        {tab === 'home' && (
          <HomeView
            quests={state.quests}
            done={state.done}
            progress={progress}
            multiplier={multiplier}
            speech={speech}
            showSpeech={state.settings.talk}
            nextRefreshText={nextRefreshText}
            avatar={state.activeAvatar}
            background={state.activeBackground}
            wornAccessories={state.wornAccessories}
            settings={state.settings}
            onTapCliff={handleTapCliff}
            onCompleteQuest={handleCompleteQuest}
          />
        )}

        {tab === 'shop' && (
          <ShopView
            points={state.points}
            owned={state.owned}
            wornAccessories={state.wornAccessories}
            activeAvatar={state.activeAvatar}
            activeBackground={state.activeBackground}
            onBuy={handleBuy}
            onEquip={handleEquip}
          />
        )}

        {tab === 'wardrobe' && (
          <WardrobeView
            owned={state.owned}
            wornAccessories={state.wornAccessories}
            activeAvatar={state.activeAvatar}
            activeBackground={state.activeBackground}
            onToggleAccessory={(item) => toggleAccessory(item)}
            onSelectAvatar={(id) => {
              setState((prev) => ({ ...prev, activeAvatar: id }));
              showToast('Avatar updated!');
            }}
            onSelectBackground={(id) => {
              setState((prev) => ({ ...prev, activeBackground: id }));
              showToast('Background updated!');
            }}
            onGoShop={() => setTab('shop')}
          />
        )}

        {tab === 'recap' && (
          <RecapView
            weeklyLogs={state.weeklyLogs}
            streak={activeStreak}
            totalPoints={state.totalPoints}
          />
        )}

        {tab === 'settings' && (
          <SettingsView
            settings={state.settings}
            onUpdateSettings={handleUpdateSettings}
            onRefreshQuests={handleRefreshQuests}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <nav className="nav">
        <button className={tab === 'home' ? 'on' : ''} onClick={() => setTab('home')}>
          <Home size={21} />
          <span>Home</span>
        </button>
        <button className={tab === 'shop' ? 'on' : ''} onClick={() => setTab('shop')}>
          <ShoppingBag size={21} />
          <span>Shop</span>
        </button>
        <button className={tab === 'wardrobe' ? 'on' : ''} onClick={() => setTab('wardrobe')}>
          <Shirt size={21} />
          <span>Wardrobe</span>
        </button>
        <button className={tab === 'recap' ? 'on' : ''} onClick={() => setTab('recap')}>
          <BarChart3 size={21} />
          <span>Recap</span>
        </button>
        <button className={tab === 'settings' ? 'on' : ''} onClick={() => setTab('settings')}>
          <Settings size={21} />
          <span>Settings</span>
        </button>
      </nav>

      <div className={`toast${toastOpen ? ' show' : ''}`}>{toastMsg}</div>

      {showInstallHelp && (
        <div className="modal-backdrop" onClick={() => setShowInstallHelp(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Ana ekrana ekle</h3>
            <p className="sub" style={{ marginTop: 4 }}>
              Add Cliffriend to your home screen to launch it full-screen like a native mobile app:
            </p>
            <div className="install-steps">
              <div>
                <strong>iPhone / iPad (Safari):</strong> Tap the <strong>Share</strong> icon (□↑)
                at the bottom, then tap <strong>&quot;Ana Ekrana Ekle&quot; / &quot;Add to Home Screen&quot;</strong>.
              </div>
              <div>
                <strong>Android (Chrome):</strong> Tap the <strong>⋮ Menu</strong> in the top right
                and select <strong>&quot;Ana ekrana ekle&quot; / &quot;Install app&quot;</strong>.
              </div>
            </div>
            <button
              className="btn alt"
              style={{ width: '100%', marginTop: 14 }}
              onClick={() => setShowInstallHelp(false)}
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </>
  );
};
