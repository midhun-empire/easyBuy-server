import { env } from "./env";

export const SERVICES = {

    AUTH: {
        name: "auth-service",
        url: env.AUTH_SERVICE_URL,
        path: "/auth"
    },

    USER: {
        name: "user-service",
        url: env.USER_SERVICE_URL,
        path: "/users"
    },

    VENDOR: {
        name: "vendor-service",
        url: env.VENDOR_SERVICE_URL,
        path: "/vendors"
    },

    PRODUCT: {
        name: "product-service",
        url: env.PRODUCT_SERVICE_URL,
        path: "/products"
    },

    SHOPPING: {
        name: "shopping-service",
        url: env.SHOPPING_SERVICE_URL,
        path: "/shopping"
    },

    ORDER: {
        name: "order-service",
        url: env.ORDER_SERVICE_URL,
        path: "/orders"
    },

    PAYMENT: {
        name: "payment-service",
        url: env.PAYMENT_SERVICE_URL,
        path: "/payments"
    },

    DELIVERY: {
        name: "delivery-service",
        url: env.DELIVERY_SERVICE_URL,
        path: "/delivery"
    },

    NOTIFICATION: {
        name: "notification-service",
        url: env.NOTIFICATION_SERVICE_URL,
        path: "/notifications"
    },

    SUPPORT: {
        name: "support-service",
        url: env.SUPPORT_SERVICE_URL,
        path: "/support"
    },

    SEARCH: {
        name: "search-service",
        url: env.SEARCH_SERVICE_URL,
        path: "/search"
    }

} as const;


export interface ServiceConfig {

    name: string;

    url: string | undefined;

    path: string;

}