import { configureStore } from "@reduxjs/toolkit";
import { priceHistoryReducer } from "./priceHistorySlice";

export const makeStore = () =>
  configureStore({ reducer: { priceHistory: priceHistoryReducer } });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
