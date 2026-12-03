import type { Metadata } from "next";
import PageShell from "@/components/layout/page-shell";

export const metadata: Metadata = { title: "About" };

const About = () => {
  return (
    <PageShell
      src="/images/ahri.jpg"
      links={[{ label: "About", href: "/about", active: true }]}
      className="items-center justify-center"
    >
      <h1 className="m-0 text-center font-display text-title text-shadow-art font-expanded sm:text-hero sm:leading-none">
        about
      </h1>
    </PageShell>
  );
};

export default About;
