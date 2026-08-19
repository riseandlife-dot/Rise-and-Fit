import type { NavIconName } from "./icons";

/**
 * `icon` is a plain string key (resolved to a component inside the client
 * nav components), not a component reference — see icons.ts for why.
 */
export type NavItem = {
  href: string;
  label: string;
  icon: NavIconName;
};
