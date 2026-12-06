import { getFeedsApi, getOrderByNumberApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { SerializedError } from '@reduxjs/toolkit';
import type { TOrder } from '@utils-types';

export type TFeedSliceState = {
  orders: TOrder[];
  total: number;
  totalToday: number;
  isLoading: boolean;
  feedsRequestId: string | null;
  error: SerializedError | null;
  currentOrder: TOrder | null;
  isOrderLoading: boolean;
  currentOrderRequestId: string | null;
};

export const feedInitialState: TFeedSliceState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  feedsRequestId: null,
  error: null,
  currentOrder: null,
  isOrderLoading: false,
  currentOrderRequestId: null,
};

export const fetchFeeds = createAsyncThunk<
  Awaited<ReturnType<typeof getFeedsApi>>,
  'manual' | void,
  { state: { feed: TFeedSliceState } }
>('feed/fetchAll', getFeedsApi, {
  condition: (source, { getState }): boolean =>
    source === 'manual' || !getState().feed.isLoading,
});

export const fetchOrderByNumber = createAsyncThunk(
  'feed/fetchByNumber',
  async (number: number) => {
    const response = await getOrderByNumberApi(number);
    return response.orders[0] ?? null;
  }
);

export const feedSlice = createSlice({
  name: 'feed',
  initialState: feedInitialState,
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
      state.isOrderLoading = false;
      state.currentOrderRequestId = null;
    },
  },
  selectors: {
    selectFeedState: (state) => state,
    selectFeedOrders: (state) => state.orders,
    selectFeedLoading: (state) => state.isLoading,
    selectCurrentOrder: (state) => state.currentOrder,
    selectOrderLoading: (state) => state.isOrderLoading,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeds.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.feedsRequestId = action.meta.requestId;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        if (state.feedsRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.feedsRequestId = null;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        if (state.feedsRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.feedsRequestId = null;
        state.error = action.error;
      })
      .addCase(fetchOrderByNumber.pending, (state, action) => {
        state.isOrderLoading = true;
        state.currentOrder = null;
        state.currentOrderRequestId = action.meta.requestId;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        if (state.currentOrderRequestId !== action.meta.requestId) return;
        state.isOrderLoading = false;
        state.currentOrderRequestId = null;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        if (state.currentOrderRequestId !== action.meta.requestId) return;
        state.isOrderLoading = false;
        state.currentOrderRequestId = null;
      });
  },
});

export const { clearCurrentOrder } = feedSlice.actions;

export const {
  selectFeedState,
  selectFeedOrders,
  selectFeedLoading,
  selectCurrentOrder,
  selectOrderLoading,
} = feedSlice.selectors;

export default feedSlice.reducer;
