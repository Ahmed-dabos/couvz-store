import { SectionHeader } from "@/components/shared/section-header";

export function AboutStory() {
  return (
    <section className="bg-white py-10 md:py-16">
      <div className="container">
        <SectionHeader
          className="[&_h2]:uppercase [&_h2]:tracking-wide text-center"
          description="Starting from a vision to redefine engineering standards, SSI & Associates has evolved into a regional powerhouse. We bridge the gap between creative architectural concepts and structural reality, backed by 20 years of hands-on experience. Every project we undertake is a testament to our dedication to quality, integrity, and the pursuit of engineering perfection."
          label="Our Story & Expertise"
          title="Engineering Legacy, Built on Trust"
        />
      </div>
    </section>
  );
}
