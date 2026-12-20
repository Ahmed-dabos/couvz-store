"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";
import {
  addToCartAction,
  clearFromCartMutation,
  getCart,
  removeFromCartMutation,
  syncCartWithServer,
  updateCartItemAmountMutation,
} from "@/actions/cart.actions";
import type { CartItem, SingleProduct } from "@/db/types/models.types";
import { useCartModal } from "@/hooks/use-cart";
import { calculateSubtotal } from "@/lib/checkout";
import { useAuth } from "./auth-provider";

/** Minimal product fields used for add-to-cart + optimistic cart rows (storefront or DB). */

interface AddToCartProps {
  item: SingleProduct;
  quantity?: number;
  variants?: string[];
}

interface CartContextType {
  addToCart: ({ item }: AddToCartProps) => Promise<void>;
  addPhysicalToCart: ({
    item,
    quantity,
    variants,
  }: {
    item: SingleProduct;
    quantity?: number;
    variants?: string[];
  }) => Promise<void>;
  cart: CartItem[];
  cartLength: number;
  clearCart: (storeId?: string) => Promise<void>;
  isInCart: (productId: string) => boolean;
  isLoading: boolean;
  isRefetchingCart: boolean;
  isRemovingFromCart: boolean;
  removeFromCart: (itemId: string) => Promise<void>;
  // removeFromWishlist: (itemId: string) => Promise<void>;
  subtotal: number;
  total: number;

  updateCartItemAmount: (
    cartItem: CartItem,
    newAmount: number
  ) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Static variable to track sync operations
let hasPerformedInitialSync = false;

export function CartProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { user } = useAuth();
  const { onOpen: onOpenModal } = useCartModal();
  const [hostname, setHostname] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHostname(window.location.hostname);
    }
  }, []);

  useEffect(() => {
    if (hostname) {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    }
  }, [hostname, queryClient]);

  // Cart query - using server action
  const {
    data: cart = [],
    isLoading: isLoadingCart,
    isRefetching: isRefetchingCart,
  } = useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      const cartData = await getCart();
      return cartData || [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false, // Don't refetch on every mount
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
  });

  // Wishlist query - ONLY fetched when user is logged in
  // const { data: wishlist = [], isLoading: isLoadingWishlist } = useQuery<
  //   WishlistItem[],
  //   Error
  // >({
  //   queryKey: ["wishlist", user?.id],
  //   queryFn: async () => {
  //     if (!user?.id) return [];
  //     const wishlistData = await getWishlist();
  //     return wishlistData || [];
  //   },

  //   staleTime: 1000 * 60 * 5, // 5 minutes
  //   refetchOnMount: false,
  //   refetchOnWindowFocus: false,
  // });

  // Sync cart with server when user logs in
  useEffect(() => {
    const syncCart = async () => {
      if (user?.id && !hasPerformedInitialSync) {
        await syncCartWithServer();
        hasPerformedInitialSync = true;

        queryClient.invalidateQueries({
          queryKey: ["cart"],
          refetchType: "none",
        });
      }
    };

    syncCart();
  }, [user?.id, queryClient]);

  // Cart mutations with optimistic updates
  const addToCartMutate = useMutation({
    mutationFn: async ({ item }: AddToCartProps) => {
      return await addToCartAction({
        productId: item.id,
      });
    },
    onMutate: async ({ item }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["cart"] });

      // Snapshot the previous value
      const previousCart = queryClient.getQueryData<CartItem[]>(["cart"]) || [];

      // Check if item already exists in cart
      const existingItem = previousCart.find(
        (cartItem) => cartItem.productId === item.id
      );
      if (existingItem) return { previousCart };

      // Fetch store details including tax info
      // const storeData = await fetchStoreWithTaxInfo(item.storeId);
      // const store =

      const newItem: CartItem = {
        id: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        userId: user?.id ?? null,
        sessionId: null,
        couponId: null,
        isNotified: false,
        metadata: null,
        product: {
          id: item.id,
          name: item.name,
          slug: item.slug,
          images: item.images,
          price: String(item.price),
          stock: item.stock,
          discount: item.discount,
        },
        productId: item.id,
        quantity: 1,
      };

      queryClient.setQueryData(["cart"], [newItem, ...previousCart]);
      onOpenModal();

      return { previousCart };
    },
    onError: (err, { item }, context) => {
      toast.error("حدث خطأ ما");
      console.error("err", err);
      // Revert to previous state on error
      if (context?.previousCart) {
        queryClient.setQueryData(["cart"], context.previousCart);
      }
    },

    onSettled: () => {
      // Only refetch if there was an error (optimistic update handles success)
      queryClient.invalidateQueries({
        queryKey: ["cart"],
      });
    },
  });
  const addPhysicalToCartMutate = useMutation({
    mutationFn: async ({
      item,
      quantity = 1,
      variants,
    }: {
      item: SingleProduct;
      quantity?: number;
      variants?: string[];
    }) => {
      return await addToCartAction({
        productId: item.id,
        quantity,
        variants,
      });
    },
    onMutate: async ({ item }) => {
      await queryClient.cancelQueries({ queryKey: ["cart"] });

      const previousCart = queryClient.getQueryData<CartItem[]>(["cart"]) || [];
      return { previousCart };
    },
    onError: (err, { item }, context) => {
      toast.error("Failed to add to cart");
      // Revert to previous state on error
      if (context?.previousCart) {
        queryClient.setQueryData(["cart"], context.previousCart);
      }
    },
    onSuccess: () => {
      onOpenModal();
    },
    onSettled: () => {
      // Refetch to sync with server
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const removeFromCartMutate = useMutation({
    mutationFn: removeFromCartMutation,
    onMutate: async (itemId) => {
      await queryClient.cancelQueries({ queryKey: ["cart"] });

      const previousCart = queryClient.getQueryData<CartItem[]>(["cart"]) || [];

      queryClient.setQueryData(
        ["cart"],
        previousCart.filter((item) => item.id !== itemId)
      );

      return { previousCart };
    },
    onError: (err, itemId, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(["cart"], context.previousCart);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["cart"],
      });
    },
  });

  const updateCartItemAmountMutate = useMutation({
    mutationFn: ({
      cartItem,
      newAmount,
    }: {
      cartItem: CartItem;
      newAmount: number;
    }) =>
      updateCartItemAmountMutation(
        {
          id: cartItem.id,
          productId: cartItem.productId,
        },
        newAmount
      ),
    onSuccess: (result) => {
      if (!result?.success && result?.error) {
        toast.error(String(result.error));
      }
    },
    onError: (err) => {
      toast.error("حدث خطأ في تحديث الكمية");
    },
    onSettled: () => {
      // Refetch after quantity update
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const clearCartMutate = useMutation({
    mutationFn: (storeId?: string) => clearFromCartMutation(storeId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["cart"] });

      const previousCart = queryClient.getQueryData<CartItem[]>(["cart"]) || [];

      queryClient.setQueryData(["cart"], []);

      return { previousCart };
    },
    onError: (err, variables, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(["cart"], context.previousCart);
      }
    },
    onSettled: () => {
      // Only invalidate, optimistic update already cleared the cart
      queryClient.invalidateQueries({
        queryKey: ["cart"],
        refetchType: "none",
      });
      router.refresh();
    },
  });

  // Wishlist mutations with optimistic updates
  // const addToWishlistMutate = useMutation({
  //   mutationFn: async (item: { productId: string; storeId: string }) => {
  //     if (!user?.id) throw new Error("User must be logged in");
  //     return await addToWishlistMutation({
  //       productId: item.productId,
  //       storeId: item.storeId,
  //     });
  //   },
  //   onMutate: async (item) => {
  //     if (!user?.id) return;
  //     await queryClient.cancelQueries({ queryKey: ["wishlist", user.id] });

  //     const previousWishlist =
  //       queryClient.getQueryData<WishlistItem[]>(["wishlist", user.id]) || [];

  //     // Check if item already exists
  //     const existingItem = previousWishlist.find(
  //       (wishItem) => wishItem.productId === item.productId
  //     );
  //     if (existingItem) return { previousWishlist };

  //     const newItem: WishlistItem = {
  //       productId: item.productId,
  //       storeId: item.storeId,
  //     };

  //     queryClient.setQueryData(
  //       ["wishlist", user.id],
  //       [...previousWishlist, newItem]
  //     );

  //     return { previousWishlist };
  //   },
  //   onError: (err, item, context) => {
  //     if (context?.previousWishlist && user?.id) {
  //       queryClient.setQueryData(
  //         ["wishlist", user.id],
  //         context.previousWishlist
  //       );
  //     }
  //   },
  //   onSettled: () => {
  //     // Only invalidate if user is logged in
  //     if (user?.id) {
  //       queryClient.invalidateQueries({
  //         queryKey: ["wishlist", user.id],
  //         refetchType: "none",
  //       });
  //     }
  //   },
  // });

  // const removeFromWishlistMutate = useMutation({
  //   mutationFn: removeFromWishlistMutation,
  //   onMutate: async (itemId) => {
  //     if (!user?.id) return;
  //     await queryClient.cancelQueries({ queryKey: ["wishlist", user.id] });

  //     const previousWishlist =
  //       queryClient.getQueryData<WishlistItem[]>(["wishlist", user.id]) || [];

  //     queryClient.setQueryData(
  //       ["wishlist", user.id],
  //       previousWishlist.filter((item) => item.productId !== itemId)
  //     );

  //     return { previousWishlist };
  //   },
  //   onError: (err, itemId, context) => {
  //     if (context?.previousWishlist && user?.id) {
  //       queryClient.setQueryData(
  //         ["wishlist", user.id],
  //         context.previousWishlist
  //       );
  //     }
  //   },
  //   onSettled: () => {
  //     // Only invalidate if user is logged in
  //     if (user?.id) {
  //       queryClient.invalidateQueries({
  //         queryKey: ["wishlist", user.id],
  //         refetchType: "none",
  //       });
  //     }
  //   },
  // });

  // const clearWishlistMutate = useMutation({
  //   mutationFn: async () => {
  //     if (!user?.id) throw new Error("User must be logged in");
  //     await clearWishlistMutation();
  //     return true;
  //   },
  //   onMutate: async () => {
  //     if (!user?.id) return;
  //     await queryClient.cancelQueries({ queryKey: ["wishlist", user.id] });

  //     const previousWishlist =
  //       queryClient.getQueryData<WishlistItem[]>(["wishlist", user.id]) || [];

  //     queryClient.setQueryData(["wishlist", user.id], []);

  //     return { previousWishlist };
  //   },
  //   onError: (err, variables, context) => {
  //     if (context?.previousWishlist && user?.id) {
  //       queryClient.setQueryData(
  //         ["wishlist", user.id],
  //         context.previousWishlist
  //       );
  //     }
  //   },
  //   onSettled: () => {
  //     // Only invalidate if user is logged in
  //     if (user?.id) {
  //       queryClient.invalidateQueries({
  //         queryKey: ["wishlist", user.id],
  //         refetchType: "none",
  //       });
  //     }
  //   },
  // });

  // Calculate cart length (total quantity of all items)
  const cartLength = cart.reduce((total, item) => total + item.quantity, 0);

  // Function to check if a product is in the cart
  const isInCart = (productId: string): boolean => {
    return cart.some((item) => item.productId === productId);
  };

  const subtotal = calculateSubtotal(cart);

  const total = subtotal;

  // const total = totalWithVat * marketplaceFee;

  const cartContext: CartContextType = {
    cart,
    cartLength,
    subtotal,
    total,
    isLoading: isLoadingCart,
    isRefetchingCart,
    isRemovingFromCart: removeFromCartMutate.isPending,
    addToCart: async ({ item }: AddToCartProps) => {
      await addToCartMutate.mutateAsync({ item });
    },

    addPhysicalToCart: async ({
      item,
      quantity,
      variants,
    }: {
      item: SingleProduct;
      quantity?: number;
      variants?: string[];
    }) => {
      await addPhysicalToCartMutate.mutateAsync({
        item,
        quantity,
        variants,
      });
    },
    removeFromCart: async (itemId: string) => {
      if (!itemId) return;
      await removeFromCartMutate.mutateAsync(itemId);
    },

    updateCartItemAmount: async (cartItem: CartItem, newAmount: number) => {
      await updateCartItemAmountMutate.mutateAsync({ cartItem, newAmount });
    },

    clearCart: async (storeId?: string) => {
      await clearCartMutate.mutateAsync(storeId);
    },

    // addToWishlist: async (item: { productId: string; storeId: string }) => {
    //   await addToWishlistMutate.mutateAsync(item);
    // },

    // removeFromWishlist: async (itemId: string) => {
    //   await removeFromWishlistMutate.mutateAsync(itemId);
    // },

    // clearWishlist: async () => {
    //   await clearWishlistMutate.mutateAsync();
    // },

    isInCart,
  };

  return (
    <CartContext.Provider value={cartContext}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
