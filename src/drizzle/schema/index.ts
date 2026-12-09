// this file aggregates all the database schemas for easier import elsewhere
import * as products from "./product-schema"
import * as tests from "./test-schema"
import * as orders from "./order-schema"
import * as auth from "./auth-schema"

export const schema = {
    ...products,
    ...tests,
    ...orders,
    ...auth,
}

export * from "./product-schema"
export * from "./test-schema"
export * from "./order-schema"
export * from "./auth-schema"
