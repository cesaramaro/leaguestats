import Button from "@/components/ui/button";
import PageShell from "@/components/layout/page-shell";

const NotFound = () => {
  return (
    <PageShell src="/images/morgana.jpg" muted className="flex-col items-center justify-center gap-6 text-center">
      <p className="m-0 font-display text-display-lg text-hollow font-expanded">404</p>
      <h1 className="m-0 font-sans text-search text-ink-muted">This page doesn&apos;t exist.</h1>
      <Button href="/" variant="champ">
        Back home
      </Button>
    </PageShell>
  );
};

export default NotFound;
