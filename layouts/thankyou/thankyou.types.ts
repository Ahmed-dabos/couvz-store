import type { getOrder } from "./thankyou.server";

export type Order = NonNullable<Awaited<ReturnType<typeof getOrder>>>;
