/**
 * ID Cardo - Frontend Mock Registration Service
 * Clearly labelled frontend demonstration layer for multi-role onboarding previews.
 * Reuses existing platformService territory simulation without creating live backend accounts.
 */

import platformService from "@/services/platformService";

export async function submitMockRegistration(roleId, formData) {
  // Simulate realistic network latency
  await new Promise((resolve) => setTimeout(resolve, 650));

  const randomSuffix = Math.floor(1000 + Math.random() * 8999);
  const referenceId = `DEMO-${roleId.toUpperCase()}-${randomSuffix}`;

  let territoryPreview = null;
  if (roleId === "school" && formData.pincode) {
    territoryPreview = await platformService.simulateAllocation(
      formData.pincode,
      formData.district || "",
      formData.state || ""
    );
  }

  return {
    isMockDemo: true,
    accountCreated: false,
    referenceId,
    roleId,
    submittedAt: new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    territoryPreview,
    payload: { ...formData },
  };
}
