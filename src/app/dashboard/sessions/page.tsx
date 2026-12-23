"use client";

import { auth } from "@/lib/auth";
import { SessionManager } from "@/components/dashboard/session-manager";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

export default function SessionsPage() {
    const { data: session } = useSession();
    const t = useTranslations("sessions");
    if (!session?.user?.id) return <div>Unauthorized</div>;
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">{t("title")}</h1>
            <SessionManager user={session?.user} />
        </div>
    );
}