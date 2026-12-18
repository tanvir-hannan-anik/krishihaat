import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";

/** Unknown or malformed batch id (P5). Rendered inside the public navbar and footer. */
export default function BatchNotFound() {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <EmptyState
        pose="think"
        title="We couldn't find that batch"
        description="The link may be wrong, or the batch was removed by its farmer group."
        actions={
          <>
            <Button asChild size="xl">
              <Link href="/batches">Browse harvest batches</Link>
            </Button>
            <Button asChild size="xl" variant="outline-brand">
              <Link href="/">Back to home</Link>
            </Button>
          </>
        }
      />
    </div>
  );
}
