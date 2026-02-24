/* eslint-disable */
/**
 * Generated utilities for implementing server-side Convex query and mutation functions.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import {
  actionGeneric,
  httpActionGeneric,
  queryGeneric,
  mutationGeneric,
  internalActionGeneric,
  internalMutationGeneric,
  internalQueryGeneric,
  componentsGeneric,
  type RegisteredAction,
  type RegisteredMutation,
  type RegisteredQuery,
} from "convex/server";
import type { DataModel } from "./dataModel.js";

/**
 * Define a query in this Convex app's public API.
 */
export declare const query: typeof queryGeneric;

/**
 * Define a mutation in this Convex app's public API.
 */
export declare const mutation: typeof mutationGeneric;

/**
 * Define an action in this Convex app's public API.
 */
export declare const action: typeof actionGeneric;

/**
 * Define a query that is only accessible from other Convex functions (not publicly callable).
 */
export declare const internalQuery: typeof internalQueryGeneric;

/**
 * Define a mutation that is only accessible from other Convex functions (not publicly callable).
 */
export declare const internalMutation: typeof internalMutationGeneric;

/**
 * Define an action that is only accessible from other Convex functions (not publicly callable).
 */
export declare const internalAction: typeof internalActionGeneric;

/**
 * Define an HTTP action.
 */
export declare const httpAction: typeof httpActionGeneric;
