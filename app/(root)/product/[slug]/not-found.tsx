import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container py-20">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="mb-6 text-8xl">📦</div>
        <h1 className="mb-4 text-3xl font-bold text-foreground">
          Product not found
        </h1>
        <p className="mb-8 max-w-md text-muted-foreground">
          Sorry, we couldn&apos;t find the product you were looking for. It may
          have been removed or the link is incorrect.
        </p>
        <div className="flex gap-4">
          <Link href="/shop">
            <Button variant="outline">Browse products</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
