"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LuLock, LuTriangleAlert } from "react-icons/lu";
import { Button, buttonClass } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { StateScreen } from "@/components/StateScreen";
import { ROLE_HOME, useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/language";
import { saveReturnPath } from "@/lib/returnPath";
import type { Role } from "@/types/api";

export function RequireRole({ role, children }: Readonly<{ role?: Role; children: React.ReactNode }>) {
  const { status, user, logout, refresh, endedFor } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "guest" && !endedFor) router.replace("/login");
  }, [status, endedFor, router]);

  if (status === "error") {
    return (
      <StateScreen>
        <div role="alert">
          <EmptyState
            tone="danger"
            icon={<LuTriangleAlert aria-hidden />}
            title={t("Something went wrong", "কিছু একটা সমস্যা হয়েছে")}
            message={t("Cannot reach the server. Please try again.", "সার্ভারের সাথে যোগাযোগ হচ্ছে না। আবার চেষ্টা করুন।")}
            action={
              <Button className="min-w-45" onClick={refresh}>
                {t("Retry", "আবার চেষ্টা করুন")}
              </Button>
            }
          />
        </div>
      </StateScreen>
    );
  }

  if (status === "guest" && endedFor) {
    return (
      <StateScreen>
        <EmptyState
          tone="info"
          icon={<LuLock aria-hidden />}
          title={t("Session ended", "সেশন শেষ হয়ে গেছে")}
          message={t("Please log in again. You will return to this page.", "আবার লগইন করুন। এই পেজেই ফিরে আসবেন।")}
          action={
            <Button
              className="min-w-45"
              onClick={() => {
                saveReturnPath(endedFor, pathname);
                router.push("/login");
              }}
            >
              {t("Log in", "লগ ইন")}
            </Button>
          }
        />
      </StateScreen>
    );
  }

  if (status !== "authed" || !user) {
    return (
      <main className="mx-auto flex max-w-sm flex-col items-center p-6 text-center">
        {t("Checking your session...", "সেশন যাচাই হচ্ছে...")}
      </main>
    );
  }

  if (role && user.role !== role) {
    return (
      <StateScreen>
        <EmptyState
          tone="danger"
          icon={<LuLock aria-hidden />}
          title={t("You don’t have access", "আপনার অনুমতি নেই")}
          message={t("Your account can’t open this page.", "আপনার অ্যাকাউন্ট থেকে এই পেজ খোলা যায় না।")}
          action={
            <>
              <Link href={ROLE_HOME[user.role]} className={buttonClass({ className: "min-w-45" })}>
                {t("Go home", "হোমে যান")}
              </Link>
              <Button variant="ghost" onClick={logout}>
                {t("Log out", "লগ আউট")}
              </Button>
            </>
          }
        />
      </StateScreen>
    );
  }

  return children;
}
