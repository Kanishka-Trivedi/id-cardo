"use client";

import React from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import SchoolOnboardingWizard from "@/components/guided/SchoolOnboardingWizard";
import { Button } from "@/components/ui/shadcn/button";
import { ArrowLeft } from "lucide-react";

export default function SchoolOnboardingPage() {
  return (
    <AppShell initialRole="school">
      <PageContainer
        title="School Onboarding & Setup Workspace"
        subtitle="Guided institutional verification, reseller territory confirmation, student form configuration, and DPDP compliance setup."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/school">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to School Overview</span>
            </Link>
          </Button>
        }
      >
        <SchoolOnboardingWizard />
      </PageContainer>
    </AppShell>
  );
}
