import AppShell from "@/components/shell/AppShell";

export default function TeacherLayout({ children }) {
  return <AppShell initialRole="teacher">{children}</AppShell>;
}
