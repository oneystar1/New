import { Dock } from './components/Dock';
import { Stage } from './components/Stage';
import { useShortcuts } from './hooks/useShortcuts';
import { AppHost } from './screens/AppHost';
import { DashboardScreen } from './screens/DashboardScreen';
import { GrokOverlay } from './screens/GrokOverlay';
import { HomeScreen } from './screens/HomeScreen';
import { IdleDimmer } from './screens/IdleDimmer';
import { SettingsPanel } from './screens/SettingsPanel';
import { HubProvider, useHub } from './state/store';

function Shell() {
  const { view } = useHub();
  useShortcuts();

  return (
    <Stage>
      <div className="flex h-full w-full flex-col">
        <div className="relative min-h-0 flex-1">
          {/* Embedded apps stay mounted underneath so returning to them is instant. */}
          <AppHost />
          {view === 'home' && <HomeScreen />}
          {view === 'dashboard' && <DashboardScreen />}
        </div>
        <Dock />
      </div>
      <SettingsPanel />
      <GrokOverlay />
      <IdleDimmer />
    </Stage>
  );
}

export default function App() {
  return (
    <HubProvider>
      <Shell />
    </HubProvider>
  );
}
