import type { ProductDiscount } from "@/db/types/common.types";
import type { CartItem } from "@/db/types/models.types";
// import { validateCouponAction } from "@/actions/checkout";
import { calculateProductPrice } from "@/lib/utils";

// Calculate total discount including both product and coupon discounts
export const calculateSubtotal = (items: CartItem[] = []) => {
  if (!items.length) return 0;
  return items.reduce((acc, item) => {
    // Sum prices of all variants
    const variantPrice =
      item.variants?.reduce(
        (sum, v) => sum + (Number(v.productVariant?.price) || 0),
        0
      ) || 0;

    const price = Number(item.product.price) + variantPrice;

    return (
      acc +
      calculateProductDiscount({
        price,
        quantity: item.quantity,
        discount: item.product.discount,
      })
    );
  }, 0);
};

// export const getCouponDiscount = async ({
//   couponCode,
//   storeId,
// }: {
//   couponCode: string | null;
//   storeId: string;
// }): Promise<Coupon | null> => {
//   if (!couponCode) return null;

//   const couponValidation = await validateCouponAction({
//     couponCode,
//     storeId,
//   });

//   if (couponValidation.valid && couponValidation.coupon) {
//     return couponValidation.coupon;
//   }

//   return null;
// };

// Calculate total for products that are eligible for VAT

export interface CalculateDiscountOptions {
  price: number;
  quantity?: number;
  discount?: ProductDiscount | null;
  // coupon?: Coupon | null;
  vat?: number;
  coupon_discount?: number;
}

export const calculateProductDiscount = ({
  price,
  quantity = 1,
  discount,
  vat = 0,
  coupon_discount = 0,
}: CalculateDiscountOptions): number => {
  const basePrice = calculateProductPrice(price, discount);

  const baseTotal = basePrice * quantity;
  const discountedTotal = baseTotal - coupon_discount;
  const vatAmount = vat > 0 ? (discountedTotal * vat) / 100 : 0;
  const totalPrice = discountedTotal + vatAmount;

  return totalPrice;
};

// export const calculateCouponDiscount = ({
//   price,
//   coupon,
// }: {
//   price: number;
//   coupon: Coupon;
// }): number => {
//   let totalDiscount = 0;
//   const couponValue = Number(coupon.value);

//   if (coupon.type === "percentage") {
//     const couponDiscount = (price * couponValue) / 100;
//     totalDiscount += couponDiscount;
//   } else {
//     const couponDiscount = couponValue;
//     totalDiscount += couponDiscount;
//   }

//   return totalDiscount;
// };

// For backward compatibility
// export const calculateDiscount = (coupon: Coupon | null, price: number) => {
//   return calculateProductDiscount({ price, coupon });
// };
