import AppShell from "@/components/shell/AppShell";

export default function ResellerLayout({ children }) {
  return <AppShell initialRole="reseller">{children}</AppShell>;
}
