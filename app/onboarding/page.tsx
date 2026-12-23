import { DEFAULT_ACCENT, DEFAULT_BRAND } from "@/lib/placeholder";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { getCurrentUser } from "@/lib/auth";
import { getClientForUser } from "@/lib/repo";

export const metadata = { title: "Configura tu clínica" };
export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/onboarding");
  const c = await getClientForUser(user);

  return (
    <main className="min-h-screen bg-mist px-5 py-10">
      <div className="mx-auto mb-8 flex max-w-2xl justify-center"><Logo /></div>
      <OnboardingWizard
        defaults={{
          name: c?.name ?? "",
          clinic_name: c?.clinic_name ?? "",
          instagram_handle: c?.instagram_handle ?? "",
          city: c?.city ?? "",
          brand_color: c?.brand_color ?? DEFAULT_BRAND,
          accent_color: c?.accent_color ?? DEFAULT_ACCENT,
          logo_url: c?.logo_url ?? null,
          services: c?.services ?? [],
          instagram_connected: c?.instagram_connected ?? false,
        }}
      />
    </main>
  );
}
