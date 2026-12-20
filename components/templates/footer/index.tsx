import {
  InstagramIcon,
  Mail01Icon,
  TiktokIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { getFooterMenus } from "@/actions/site.actions";
import { ScrollToTopButton } from "@/components/shared/scroll-to-top";
import { EMAIL_ADDRESS, SOCIALS_LINKS } from "@/constants/socials";

const SOCIAL_ICONS = [
  { icon: InstagramIcon, href: SOCIALS_LINKS.instagram, label: "Instagram" },
  { icon: TiktokIcon, href: SOCIALS_LINKS.tiktok, label: "TikTok" },
  { icon: Mail01Icon, href: `mailto:${EMAIL_ADDRESS}`, label: "Email" },
] as const;

const footerLinkClass =
  "text-sm text-brand-black/80 transition-colors hover:text-brand-black";

export async function Footer() {
  const footerMenus = await getFooterMenus();
  const hasLinks = footerMenus.length > 0;
  return (
    <>
      <footer className="mt-6 md:mt-10">
        <div className="border-t border-brand-black/10 bg-brand-card-gray">
          <div className="container py-8 md:py-10">
            <div
              className={
                hasLinks
                  ? "grid grid-cols-1 gap-10 md:grid-cols-2 md:items-start md:gap-12"
                  : "flex flex-col"
              }
            >
              <div className="flex max-w-sm flex-col gap-5">
                <Link className="inline-block w-fit select-none" href="/">
                  <span className="font-overpass text-2xl font-bold uppercase tracking-tight text-brand-black md:text-3xl">
                    COUVZ
                  </span>
                </Link>
                <div className="flex flex-col gap-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-brand-black/50">
                    Follow us
                  </p>
                  <div className="flex items-center gap-2 sm:gap-3">
                    {SOCIAL_ICONS.map((s) => (
                      <Link
                        aria-label={s.label}
                        className="text-brand-black transition-opacity hover:opacity-65"
                        href={s.href}
                        key={s.label}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <HugeiconsIcon
                          className="size-6"
                          icon={s.icon}
                          strokeWidth={1.5}
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {hasLinks && (
                <nav
                  aria-labelledby="footer-important-links-heading"
                  className="flex max-w-sm flex-col gap-3"
                >
                  <h2
                    className="text-[11px] font-medium uppercase tracking-wider text-brand-black/50"
                    id="footer-important-links-heading"
                  >
                    Important links
                  </h2>
                  <ul className="flex flex-col gap-1.5">
                    {footerMenus.map((item) => (
                      <li key={item.id}>
                        <Link
                          className={footerLinkClass}
                          href={item.url}
                          rel={item.newTab ? "noreferrer" : undefined}
                          target={item.newTab ? "_blank" : undefined}
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>

            <div className="mt-8 border-t border-brand-black/10 pt-6 md:mt-10">
              <p className="text-center text-xs text-brand-medium-gray">
                &copy; {new Date().getFullYear()} COUVZ. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      <ScrollToTopButton />
    </>
  );
}
