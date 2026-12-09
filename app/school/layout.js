import AppShell from "@/components/shell/AppShell";

export default function SchoolLayout({ children }) {
  return <AppShell initialRole="school">{children}</AppShell>;
}
