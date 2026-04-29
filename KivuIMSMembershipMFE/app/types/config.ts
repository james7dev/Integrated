export interface ProfileTabConfig {
  id: number;
  labelKey: string;
  defaultLabel: string;
  ariaControls: string;
  content: React.ReactNode;
}

export interface DynamicTabsProps {
  tabsConfig: ProfileTabConfig[];
  defaultTab?: number;
}
