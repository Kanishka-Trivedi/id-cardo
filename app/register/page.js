import MultiRoleRegistration from "@/components/auth/MultiRoleRegistration";

export const metadata = {
  title: "Register Workspace | ID Cardo",
  description:
    "Multi-role onboarding experience for School Administrators, Teachers, Reseller Partners, and Manufacturing Plants.",
};

export default function RegisterPage() {
  return <MultiRoleRegistration initialRole="school" />;
}
