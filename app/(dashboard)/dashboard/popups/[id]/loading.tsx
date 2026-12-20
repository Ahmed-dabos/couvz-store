import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="flex w-full h-full items-center justify-center">
      <div className="flex items-center gap-2">
        <Spinner />
      </div>
    </div>
  );
}
