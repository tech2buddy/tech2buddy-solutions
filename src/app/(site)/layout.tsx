import SmoothScroll from "@/components/SmoothScroll";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import BuddyHelper from "@/components/BuddyHelper";
import Intro from "@/components/Intro";
import Guide from "@/components/Guide";

/** The public website: intro, nav, footer and Buddy. The admin has its own layout without them. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Intro />
      <SmoothScroll>
        <Nav />
        {children}
        <Footer />
        <BuddyHelper />
      </SmoothScroll>
      <Guide />
    </>
  );
}
