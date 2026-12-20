import { Spinner } from "@/components/ui/spinner";

export default function loading() {
  return (
    <div className="flex-center h-full">
      <Spinner className="size-10" />
    </div>
  );
}
