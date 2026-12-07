import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { useDispatch as dispatchHook, useSelector as selectorHook } from 'react-redux';

import { rootReducer } from './rootReducer';
import { clearConstructor } from './slices/constructor-slice';
import { createOrder } from './slices/order-slice';

const listenerMiddleware = createListenerMiddleware();

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof rootReducer>;

export type AppDispatch = typeof store.dispatch;

const startAppListening = listenerMiddleware.startListening.withTypes<
  RootState,
  AppDispatch
>();

startAppListening({
  actionCreator: createOrder.fulfilled,
  effect: (action, listenerApi): void => {
    if (listenerApi.getOriginalState().order.orderRequestId === action.meta.requestId) {
      listenerApi.dispatch(clearConstructor());
    }
  },
});

export const useDispatch = dispatchHook.withTypes<AppDispatch>();
export const useSelector = selectorHook.withTypes<RootState>();

export default store;
