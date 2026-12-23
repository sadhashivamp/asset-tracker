import { configureStore } from "@reduxjs/toolkit";

// The price history slice replaces this empty reducer in the next PR.
const rootReducer = (state: Record<string, never> = {}) => state;

export const makeStore = () => configureStore({ reducer: rootReducer });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
