"use client";

import React from "react";
import Link from "next/link";
import AppShell from "@/components/shell/AppShell";
import PageContainer from "@/components/shell/PageContainer";
import CreateOrderWizard from "@/components/guided/CreateOrderWizard";
import { Button } from "@/components/ui/shadcn/button";
import { ArrowLeft } from "@/components/ui/icons";

export default function CreateNewOrderPage() {
  return (
    <AppShell initialRole="school">
      <PageContainer
        title="Create New ID Card Order"
        subtitle="Launch an independent batch order using your school's verified profile, classes, reseller assignment, and approved templates."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/school/orders">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All School Orders</span>
            </Link>
          </Button>
        }
      >
        <CreateOrderWizard />
      </PageContainer>
    </AppShell>
  );
}
