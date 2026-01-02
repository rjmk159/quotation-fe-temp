// store/index.ts
import { configureStore } from "@reduxjs/toolkit";
import quotationReducer from "./quotationSlice";

export const store = configureStore({
  reducer: {
    quotation: quotationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
