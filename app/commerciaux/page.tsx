import { redirect } from "next/navigation";
export const metadata = { title: "Agents commerciaux — Sellink" };
export default function Page() {
  redirect("/agents");
}
