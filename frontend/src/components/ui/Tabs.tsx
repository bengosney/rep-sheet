import {
  TabGroup,
  TabList,
  Tab as HTab,
  TabPanels,
  TabPanel as HTabPanel,
} from "@headlessui/react";
import type { ReactNode } from "react";

interface TabItem {
  label: ReactNode;
  content: ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  defaultIndex?: number;
  onChange?: (index: number) => void;
}

export function Tabs({ tabs, defaultIndex = 0, onChange }: TabsProps) {
  return (
    <TabGroup defaultIndex={defaultIndex} onChange={onChange}>
      <TabList className="ui-tab-list">
        {tabs.map((tab, i) => (
          <HTab key={i} className="ui-tab">
            {tab.label}
          </HTab>
        ))}
      </TabList>
      <TabPanels>
        {tabs.map((tab, i) => (
          <HTabPanel key={i} className="ui-tab-panel">
            {tab.content}
          </HTabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  );
}
