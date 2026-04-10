import { useCallback, useEffect, useState } from 'react';
import type { AppData } from './types';
import { loadData, saveData } from './lib/storage';
import KidHome from './components/KidHome';
import SpellItMode from './components/SpellItMode';
import ListenReadMode from './components/ListenReadMode';
import SoundItOutMode from './components/SoundItOutMode';
import GamesMode from './components/GamesMode';
import ParentPortal from './components/ParentPortal';
import { stopSpeaking } from './lib/speech';

type View = 'home' | 'spell' | 'listen' | 'sound' | 'games' | 'parent';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [view, setView] = useState<View>('home');

  useEffect(() => {
    saveData(data);
  }, [data]);

  const update = useCallback(
    (patch: Partial<AppData> | ((d: AppData) => AppData)) => {
      setData((prev) =>
        typeof patch === 'function' ? (patch as (d: AppData) => AppData)(prev) : { ...prev, ...patch }
      );
    },
    []
  );

  const goHome = () => {
    stopSpeaking();
    setView('home');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-rose-50 to-amber-50">
      {view === 'home' && <KidHome data={data} onPick={(v) => setView(v)} />}
      {view === 'spell' && <SpellItMode data={data} update={update} back={goHome} />}
      {view === 'listen' && <ListenReadMode data={data} back={goHome} />}
      {view === 'sound' && <SoundItOutMode data={data} back={goHome} />}
      {view === 'games' && <GamesMode data={data} update={update} back={goHome} />}
      {view === 'parent' && <ParentPortal data={data} update={update} back={goHome} />}
    </div>
  );
}
