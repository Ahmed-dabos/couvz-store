import { Spinner } from "@/components/ui/spinner";

export default function Loading() {
  return (
    <div className="flex w-full h-full items-center justify-center">
      <Spinner className="size-10" />
    </div>
  );
}
