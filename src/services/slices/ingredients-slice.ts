import { getIngredientsApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { SerializedError } from '@reduxjs/toolkit';
import type { TIngredient } from '@utils-types';

export type TIngredientsState = {
  items: TIngredient[];
  isLoading: boolean;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: SerializedError | null;
};

const initialState: TIngredientsState = {
  items: [],
  isLoading: false,
  status: 'idle',
  error: null,
};

export const fetchIngredients = createAsyncThunk<
  TIngredient[],
  void,
  { state: { ingredients: TIngredientsState } }
>('ingredients/fetchAll', getIngredientsApi, {
  condition: (_, { getState }) => {
    const { isLoading, items } = getState().ingredients;
    if (isLoading || items.length > 0) {
      return false;
    }
    return true;
  },
});

export const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {},
  selectors: {
    selectIngredients: (state) => state.items,
    selectIngredientsLoading: (state) => state.isLoading,
    selectIngredientsStatus: (state) => state.status,
    selectIngredientsError: (state) => state.error,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state) => {
        state.isLoading = true;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        state.isLoading = false;
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.isLoading = false;
        state.status = 'failed';
        state.error = action.error;
      });
  },
});

export const {
  selectIngredients,
  selectIngredientsLoading,
  selectIngredientsStatus,
  selectIngredientsError,
} = ingredientsSlice.selectors;

export default ingredientsSlice.reducer;
