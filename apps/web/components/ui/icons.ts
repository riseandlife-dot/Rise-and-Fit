import { Home, Dumbbell, TrendingUp, Activity, User } from "lucide-react";

/**
 * Icon *references* can't cross the Server->Client Component boundary
 * reliably (works in dev, breaks during production static generation with
 * "Element type is invalid"). Nav items are built in a Server Component
 * (the layout) but rendered by Client Components (BottomNavigation/TopBar),
 * so we pass a plain string key across that boundary and resolve it to the
 * actual Lucide component here, inside client-only module space.
 */
export const NAV_ICONS = {
  home: Home,
  dumbbell: Dumbbell,
  "trending-up": TrendingUp,
  activity: Activity,
  user: User,
} as const;

export type NavIconName = keyof typeof NAV_ICONS;
