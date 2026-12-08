import { redirect } from "next/navigation";

export const metadata = {
  title: "School Registration | ID Cardo",
  description:
    "Enroll your school institution with UDISE verification and administrator setup on ID Cardo.",
};

export default function RegisterPage() {
  redirect("/register/school");
}
