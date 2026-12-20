import { PageHero } from "@/components/page-hero";
import { ReturnRequestForm } from "./components/return-request-form";

export default function ReturnRequestPage() {
  return (
    <>
      <PageHero
        description="Not satisfied with your order? Fill in the form below and our team
    will get back to you within 2–3 business days."
        label="Returns & Exchanges"
        title="Submit a Request"
      />

      <section className="py-8">
        <div className="container max-w-2xl">
          <ReturnRequestForm />
        </div>
      </section>
    </>
  );
}
