import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms governing your use of Booklet.pk.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="May 30, 2026"
      sections={[
        {
          heading: "1. Acceptance of Terms",
          body: "By accessing or using Booklet.pk, you agree to be bound by these Terms & Conditions and our Privacy Policy.",
        },
        {
          heading: "2. Accounts",
          body: "You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. Accounts found violating our policies may be suspended.",
        },
        {
          heading: "3. Purchases & Access",
          body: "Digital purchases grant you a personal, non-transferable licence to read and download the content for personal use. You may not redistribute, resell or publicly share purchased files.",
        },
        {
          heading: "4. Seller Responsibilities",
          body: "Sellers must own or have the rights to all content they upload. Uploading infringing, illegal or abusive material is prohibited and may result in removal and account termination.",
        },
        {
          heading: "5. Refunds",
          body: "Because content is delivered digitally and instantly, sales are generally final. Contact support@booklet.pk for issues with corrupt or mis-described files.",
        },
        {
          heading: "6. Limitation of Liability",
          body: "Booklet.pk is provided 'as is'. We are not liable for indirect or consequential damages arising from use of the platform to the maximum extent permitted by law.",
        },
      ]}
    />
  );
}
