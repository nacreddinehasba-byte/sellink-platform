import { redirect } from "next/navigation";
export const metadata = { title: "Agents commerciaux" };
export default function Page() {
  redirect("/agents");
}
