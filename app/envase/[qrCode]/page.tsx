import { redirect } from "next/navigation";

// Older printed labels may still point here. Operations belong to the merchant.
export default function LegacyContainerPage() {
  redirect("/");
}
