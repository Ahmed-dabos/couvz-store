import { ContactForm } from "./components/contact-form";
import { ContactInfo } from "./components/contact-info";

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="py-14 text-center border-b border-border">
        <div className="container max-w-xl">
          <p className="text-sm font-medium text-brand-gold uppercase tracking-widest mb-3">
            Contact
          </p>
          <h1 className="font-heading text-3xl font-bold sm:text-4xl">
            <span className="text-brand-dark">Say </span>
            <span className="text-brand-primary">Hello</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            We're a small team with a big heart. Every message is read
            personally.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="container">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-2">
            <ContactInfo />
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
