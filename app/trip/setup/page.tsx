import type { Metadata } from "next";
import { Wizard } from "@/components/trip/wizard";

export const metadata: Metadata = {
  title: "New trip",
};

export default function TripSetupPage() {
  return <Wizard />;
}
