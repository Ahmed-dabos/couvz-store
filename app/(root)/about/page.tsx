import type { Metadata } from "next";
import AboutPage from "@/layouts/about/about.page";

export const metadata: Metadata = {
  title: "About Us | RoDo Store",
  description:
    "Learn about RoDo Store — our story, our passion for feminine jewelry, and the values that drive us to bring you the most beautiful accessories.",
};

export default function Page() {
  return <AboutPage />;
}
