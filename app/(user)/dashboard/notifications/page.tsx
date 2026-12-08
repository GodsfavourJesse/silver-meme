import type { Metadata } from "next";

import { NotificationsPageClient } from "@/app/components/userComponents/notifications/NotificationsPageClient";

export const instant = false;

export const metadata: Metadata = {
    title: "Notifications | EMEVEND",
    description: "View your EMEVEND account and vehicle listing updates.",
    robots: { index: false, follow: false },
};

export default function NotificationsPage() {
    return <NotificationsPageClient />;
}
