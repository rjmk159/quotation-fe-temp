import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type QuotationState = {
  master: any | null;
  pages: Record<string, any>;
};

const initialState: QuotationState = {
  master: null,
  pages: {},
};

const quotationSlice = createSlice({
  name: "quotation",
  initialState,
  reducers: {
    setQuotationMaster(state, action: PayloadAction<any>) {
      console.log("Setting quotation master:", action.payload);
      state.master = action.payload;
    },
    setQuotationPage(
      state,
      action: PayloadAction<{ page: string; data: any }>
    ) {
      console.log("Setting page data:", action.payload.page, action.payload.data);
      state.pages[action.payload.page] = action.payload.data;
    },
    resetQuotation(state) {
      state.master = null;
      state.pages = {};
    },
  },
});

export const {
  setQuotationMaster,
  setQuotationPage,
  resetQuotation,
} = quotationSlice.actions;

export default quotationSlice.reducer;
