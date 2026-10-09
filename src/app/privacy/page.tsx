import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Booklet.pk collects, uses and protects your data.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="May 30, 2026"
      sections={[
        {
          heading: "1. Information We Collect",
          body: "We collect the information you provide when you create an account (name, email and, where applicable, profile photo via Google Sign-In), as well as purchase history, reading progress and content you upload as a seller.",
        },
        {
          heading: "2. How We Use Your Data",
          body: "Your data is used to provide and improve the service: authenticating you, processing payments, delivering purchased content, personalising recommendations and keeping the platform secure.",
        },
        {
          heading: "3. Payments",
          body: "Payments are processed by trusted providers (Stripe, JazzCash, EasyPaisa). We never store your full card details on our servers.",
        },
        {
          heading: "4. Cookies & Sessions",
          body: "We use a secure, httpOnly session cookie to keep you signed in. We do not sell your personal information to third parties.",
        },
        {
          heading: "5. Data Security",
          body: "Passwords are encrypted with industry-standard hashing. We apply rate limiting, input validation and secure download URLs to protect your account and content.",
        },
        {
          heading: "6. Your Rights",
          body: "You may access, update or delete your account data at any time from your profile, or by contacting support@booklet.pk.",
        },
      ]}
    />
  );
}
