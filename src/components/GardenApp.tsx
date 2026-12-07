"use client";

import { GardenContext } from "./garden/context";
import { useGardenState } from "./garden/useGardenState";
import { TopBar } from "./garden/TopBar";
import { MapArea } from "./garden/MapArea";
import { Panel } from "./garden/Panel";
import { TabBar } from "./garden/TabBar";
import { Dialogs } from "./garden/Dialogs";

/**
 * The planner. State lives in useGardenState and reaches every piece through GardenContext.
 * Each step has its own component in ./garden/steps; Panel picks the one for the current step.
 */
export default function GardenApp({ initialQuery }: { initialQuery?: string }) {
  const garden = useGardenState(initialQuery);
  return (
    <GardenContext.Provider value={garden}>
      <div className="app">
        <TopBar />
        <MapArea />
        <Panel />
        <TabBar />
        <Dialogs />
      </div>
    </GardenContext.Provider>
  );
}
