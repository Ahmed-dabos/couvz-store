import { AboutHero } from "./components/about-hero";
import { AboutStatsStrip } from "./components/about-stats-strip";
import { AboutStory } from "./components/about-story";
import { AboutVision } from "./components/about-vision";

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStatsStrip />
      <AboutStory />
      <AboutVision />
    </>
  );
}
