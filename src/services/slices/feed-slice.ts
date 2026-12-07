import { getFeedsApi, getOrderByNumberApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { SerializedError } from '@reduxjs/toolkit';
import type { TOrder } from '@utils-types';

type TRequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type TFeedSliceState = {
  orders: TOrder[];
  total: number;
  totalToday: number;
  isLoading: boolean;
  hasLoadedFeeds: boolean;
  feedsStatus: TRequestStatus;
  feedsRequestId: string | null;
  feedsRequestSource: 'manual' | 'auto' | null;
  error: SerializedError | null;
  currentOrder: TOrder | null;
  isOrderLoading: boolean;
  orderStatus: TRequestStatus;
  orderError: SerializedError | null;
  currentOrderRequestId: string | null;
};

export const feedInitialState: TFeedSliceState = {
  orders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  hasLoadedFeeds: false,
  feedsStatus: 'idle',
  feedsRequestId: null,
  feedsRequestSource: null,
  error: null,
  currentOrder: null,
  isOrderLoading: false,
  orderStatus: 'idle',
  orderError: null,
  currentOrderRequestId: null,
};

export const fetchFeeds = createAsyncThunk<
  Awaited<ReturnType<typeof getFeedsApi>>,
  'manual' | void,
  { state: { feed: TFeedSliceState } }
>('feed/fetchAll', getFeedsApi, {
  condition: (source, { getState }): boolean => {
    const { isLoading, feedsRequestSource } = getState().feed;
    if (source === 'manual') {
      return feedsRequestSource !== 'manual';
    }
    return !isLoading;
  },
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
      state.orderStatus = 'idle';
      state.orderError = null;
      state.currentOrderRequestId = null;
    },
  },
  selectors: {
    selectFeedState: (state) => state,
    selectFeedOrders: (state) => state.orders,
    selectFeedLoading: (state) => state.isLoading,
    selectHasLoadedFeeds: (state) => state.hasLoadedFeeds,
    selectFeedStatus: (state) => state.feedsStatus,
    selectFeedError: (state) => state.error,
    selectCurrentOrder: (state) => state.currentOrder,
    selectOrderLoading: (state) => state.isOrderLoading,
    selectCurrentOrderStatus: (state) => state.orderStatus,
    selectCurrentOrderError: (state) => state.orderError,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeeds.pending, (state, action) => {
        state.isLoading = true;
        state.feedsStatus = 'loading';
        state.error = null;
        state.feedsRequestId = action.meta.requestId;
        state.feedsRequestSource = action.meta.arg === 'manual' ? 'manual' : 'auto';
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        if (state.feedsRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.hasLoadedFeeds = true;
        state.feedsStatus = 'succeeded';
        state.feedsRequestId = null;
        state.feedsRequestSource = null;
        state.orders = action.payload.orders;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        if (state.feedsRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.hasLoadedFeeds = true;
        state.feedsStatus = 'failed';
        state.feedsRequestId = null;
        state.feedsRequestSource = null;
        state.error = action.error;
      })
      .addCase(fetchOrderByNumber.pending, (state, action) => {
        state.isOrderLoading = true;
        state.orderStatus = 'loading';
        state.orderError = null;
        state.currentOrder = null;
        state.currentOrderRequestId = action.meta.requestId;
      })
      .addCase(fetchOrderByNumber.fulfilled, (state, action) => {
        if (state.currentOrderRequestId !== action.meta.requestId) return;
        state.isOrderLoading = false;
        state.orderStatus = 'succeeded';
        state.currentOrderRequestId = null;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderByNumber.rejected, (state, action) => {
        if (state.currentOrderRequestId !== action.meta.requestId) return;
        state.isOrderLoading = false;
        state.orderStatus = 'failed';
        state.orderError = action.error;
        state.currentOrderRequestId = null;
      });
  },
});

export const { clearCurrentOrder } = feedSlice.actions;

export const {
  selectFeedState,
  selectFeedOrders,
  selectFeedLoading,
  selectHasLoadedFeeds,
  selectFeedStatus,
  selectFeedError,
  selectCurrentOrder,
  selectOrderLoading,
  selectCurrentOrderStatus,
  selectCurrentOrderError,
} = feedSlice.selectors;

export default feedSlice.reducer;
