"use client";

import React from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import SchoolOnboardingWizard from "@/components/guided/SchoolOnboardingWizard";
import { Button } from "@/components/ui/shadcn/button";
import { ArrowLeft } from "@/components/ui/icons";

export default function SchoolOnboardingPage() {
  return (
    <AppShell initialRole="school">
      <PageContainer
        title="Guided Setup"
        subtitle="Your school's setup progress and next steps."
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
