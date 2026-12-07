import { getOrdersApi, orderBurgerApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { getCookie } from '@utils/cookie';

import { logoutUser } from './user-slice';

import type { TOrder } from '@utils-types';

export type TOrderState = {
  orderRequest: boolean;
  orderRequestId: string | null;
  orderModalData: TOrder | null;
  userOrders: TOrder[];
  isUserOrdersLoading: boolean;
  hasLoadedUserOrders: boolean;
  userOrdersRequestId: string | null;
  error: string | null;
};

export const orderInitialState: TOrderState = {
  orderRequest: false,
  orderRequestId: null,
  orderModalData: null,
  userOrders: [],
  isUserOrdersLoading: false,
  hasLoadedUserOrders: false,
  userOrdersRequestId: null,
  error: null,
};

export const createOrder = createAsyncThunk(
  'order/create',
  async (ingredients: string[]) => {
    const res = await orderBurgerApi(ingredients);
    return res.order;
  }
);

export const fetchUserOrders = createAsyncThunk('order/fetchUserOrders', getOrdersApi, {
  condition: () => Boolean(getCookie('accessToken')),
});

export const orderSlice = createSlice({
  name: 'order',
  initialState: orderInitialState,
  reducers: {
    clearOrderModalData: (state) => {
      state.orderModalData = null;
    },
  },
  selectors: {
    selectOrderRequest: (state) => state.orderRequest,
    selectOrderModalData: (state) => state.orderModalData,
    selectUserOrders: (state) => state.userOrders,
    selectUserOrdersLoading: (state) => state.isUserOrdersLoading,
    selectHasLoadedUserOrders: (state) => state.hasLoadedUserOrders,
    selectOrderError: (state) => state.error,
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state, action) => {
        state.orderRequest = true;
        state.orderModalData = null;
        state.error = null;
        state.orderRequestId = action.meta.requestId;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        if (state.orderRequestId !== action.meta.requestId) return;
        state.orderRequest = false;
        state.orderRequestId = null;
        state.orderModalData = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        if (state.orderRequestId !== action.meta.requestId) return;
        state.orderRequest = false;
        state.orderRequestId = null;
        state.error = action.error.message ?? 'Ошибка оформления заказа';
      })
      .addCase(fetchUserOrders.pending, (state, action) => {
        state.isUserOrdersLoading = true;
        state.userOrdersRequestId = action.meta.requestId;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        if (state.userOrdersRequestId !== action.meta.requestId) return;
        state.isUserOrdersLoading = false;
        state.hasLoadedUserOrders = true;
        state.userOrdersRequestId = null;
        state.userOrders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        if (state.userOrdersRequestId !== action.meta.requestId) return;
        state.isUserOrdersLoading = false;
        state.hasLoadedUserOrders = true;
        state.userOrdersRequestId = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.userOrders = [];
        state.orderModalData = null;
        state.orderRequest = false;
        state.orderRequestId = null;
        state.isUserOrdersLoading = false;
        state.hasLoadedUserOrders = false;
        state.userOrdersRequestId = null;
        state.error = null;
      });
  },
});

export const { clearOrderModalData } = orderSlice.actions;

export const {
  selectOrderRequest,
  selectOrderModalData,
  selectUserOrders,
  selectUserOrdersLoading,
  selectHasLoadedUserOrders,
  selectOrderError,
} = orderSlice.selectors;

export default orderSlice.reducer;
