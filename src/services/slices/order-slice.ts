import { getCookie } from '@/utils/cookie';
import { getOrdersApi, orderBurgerApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { logoutUser } from './user-slice';

import type { TOrder } from '@utils-types';

export type TOrderState = {
  orderRequest: boolean;
  orderModalData: TOrder | null;
  userOrders: TOrder[];
  isUserOrdersLoading: boolean;
  userOrdersRequestId: string | null;
  error: string | null;
};

export const orderInitialState: TOrderState = {
  orderRequest: false,
  orderModalData: null,
  userOrders: [],
  isUserOrdersLoading: false,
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
    selectOrderError: (state) => state.error,
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.orderRequest = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orderRequest = false;
        state.orderModalData = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.orderRequest = false;
        state.error = action.error.message ?? 'Ошибка оформления заказа';
      })
      .addCase(fetchUserOrders.pending, (state, action) => {
        state.isUserOrdersLoading = true;
        state.userOrdersRequestId = action.meta.requestId;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        if (
          state.userOrdersRequestId !== action.meta.requestId ||
          !getCookie('accessToken')
        ) {
          return;
        }
        state.isUserOrdersLoading = false;
        state.userOrdersRequestId = null;
        state.userOrders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        if (state.userOrdersRequestId !== action.meta.requestId) {
          return;
        }
        state.isUserOrdersLoading = false;
        state.userOrdersRequestId = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.userOrders = [];
        state.orderModalData = null;
        state.orderRequest = false;
        state.isUserOrdersLoading = false;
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
  selectOrderError,
} = orderSlice.selectors;

export default orderSlice.reducer;
