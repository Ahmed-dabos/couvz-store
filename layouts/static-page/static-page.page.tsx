import { PageHero } from "@/components/page-hero";
import type { Page } from "@/db/types/models.types";
import { TableOfContents } from "./static-page.client";
import { processBlogToc } from "./static-page.libs";

export async function StaticPage({ page }: { page: Page }) {
  const { html: processedContent, toc } = await processBlogToc(page.body || "");

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: page.name }]}
        title={page.name}
      />
      <main className="relative container">
        <div className="w-full px-5 grid grid-cols-1 md:grid-cols-12 gap-x-4 mb-14 lg:mb-20">
          <div className="md:col-span-12 lg:col-span-9 min-w-0">
            <TableOfContents className="lg:hidden block my-8" toc={toc} />

            <article
              className="prose  prose-black max-w-none"
              dangerouslySetInnerHTML={{ __html: processedContent }}
            />
          </div>

          <TableOfContents
            className="lg:block hidden md:col-span-3"
            toc={toc}
          />
        </div>
      </main>
    </>
  );
}
