import { redirect } from "next/navigation";

export default function TrainerRedirectPage() {
  redirect("/student/profile/trainer");
}
