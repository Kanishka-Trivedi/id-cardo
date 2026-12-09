import AppShell from "@/components/shell/AppShell";

export default function PlantLayout({ children }) {
  return <AppShell initialRole="plant">{children}</AppShell>;
}
