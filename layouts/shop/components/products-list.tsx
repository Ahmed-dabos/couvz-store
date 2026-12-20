import { getProducts } from "../shop.server";
import { ProductsListClient } from "./products-list-client";

export async function ProductsList() {
  const { data, count } = await getProducts({ page: 1 });

  return <ProductsListClient initialProducts={data} totalCount={count} />;
}
