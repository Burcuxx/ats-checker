import { HomePage } from "@/components/home/HomePage";
import { homeMetadata } from "@/lib/metadata";

export const metadata = homeMetadata("tr");

export default function TurkishHomePage() {
  return <HomePage locale="tr" />;
}
