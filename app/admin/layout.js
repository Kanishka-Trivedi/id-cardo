import AppShell from "@/components/shell/AppShell";

export default function AdminLayout({ children }) {
  return <AppShell initialRole="admin">{children}</AppShell>;
}
