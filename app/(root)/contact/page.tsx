import type { Metadata } from "next";
import ContactPage from "@/layouts/contact/contact.page";

export const metadata: Metadata = {
  title: "Contact | RoDo Store",
  description:
    "Get in touch with the RoDo Store team. We're here to help with orders, returns, and any questions.",
};

export default function Page() {
  return <ContactPage />;
}
