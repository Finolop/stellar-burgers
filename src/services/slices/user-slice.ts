import {
  getUserApi,
  loginUserApi,
  logoutApi,
  registerUserApi,
  updateUserApi,
} from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { deleteCookie, getCookie, setCookie } from '@utils/cookie';

import type { TLoginData, TRegisterData } from '@api';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { TUser } from '@utils-types';

export type TUserState = {
  user: TUser | null;
  isAuthChecked: boolean;
  isAuthChecking: boolean;
  isLoading: boolean;
  updateRequestId: string | null;
  error: string | null;
};

export const userInitialState: TUserState = {
  user: null,
  isAuthChecked: false,
  isAuthChecking: false,
  isLoading: false,
  updateRequestId: null,
  error: null,
};

export const checkUserAuth = createAsyncThunk<
  TUser | null,
  void,
  { state: { user: TUserState }; rejectValue: string }
>(
  'user/checkAuth',
  async (_, { rejectWithValue }) => {
    if (!getCookie('accessToken')) {
      return null;
    }

    try {
      const res = await getUserApi();
      return res.user;
    } catch (err) {
      deleteCookie('accessToken');
      localStorage.removeItem('refreshToken');
      return rejectWithValue((err as Error).message ?? 'Ошибка проверки авторизации');
    }
  },
  {
    condition: (_, { getState }): boolean => {
      const { isAuthChecked, isAuthChecking } = getState().user;
      return !isAuthChecked && !isAuthChecking;
    },
  }
);

export const loginUser = createAsyncThunk<TUser, TLoginData, { rejectValue: string }>(
  'user/login',
  async (data, { rejectWithValue }) => {
    try {
      const res = await loginUserApi(data);
      setCookie('accessToken', res.accessToken);
      localStorage.setItem('refreshToken', res.refreshToken);
      return res.user;
    } catch (err) {
      return rejectWithValue((err as Error).message ?? 'Ошибка входа');
    }
  }
);

export const registerUser = createAsyncThunk<
  TUser,
  TRegisterData,
  { rejectValue: string }
>('user/register', async (data, { rejectWithValue }) => {
  try {
    const res = await registerUserApi(data);
    setCookie('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
    return res.user;
  } catch (err) {
    return rejectWithValue((err as Error).message ?? 'Ошибка регистрации');
  }
});

export const updateUser = createAsyncThunk<
  TUser,
  Partial<TRegisterData>,
  { rejectValue: string }
>('user/update', async (data, { rejectWithValue }) => {
  try {
    const res = await updateUserApi(data);
    return res.user;
  } catch (err) {
    return rejectWithValue((err as Error).message ?? 'Ошибка обновления данных');
  }
});

export const logoutUser = createAsyncThunk('user/logout', async () => {
  await logoutApi();
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
});

export const userSlice = createSlice({
  name: 'user',
  initialState: userInitialState,
  reducers: {
    setUser: (state, action: PayloadAction<TUser | null>) => {
      state.user = action.payload;
    },
    setAuthChecked: (state, action: PayloadAction<boolean>) => {
      state.isAuthChecked = action.payload;
    },
    clearUserError: (state) => {
      state.error = null;
    },
  },
  selectors: {
    selectUser: (state) => state.user,
    selectIsAuthChecked: (state) => state.isAuthChecked,
    selectUserLoading: (state) => state.isLoading,
    selectUserError: (state) => state.error,
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkUserAuth.pending, (state) => {
        state.isAuthChecking = true;
      })
      .addCase(checkUserAuth.fulfilled, (state, action) => {
        state.isAuthChecking = false;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(checkUserAuth.rejected, (state) => {
        state.isAuthChecking = false;
        state.user = null;
        state.isAuthChecked = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Ошибка входа';
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Ошибка регистрации';
      })
      .addCase(updateUser.pending, (state, action) => {
        state.isLoading = true;
        state.error = null;
        state.updateRequestId = action.meta.requestId;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        if (state.updateRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.updateRequestId = null;
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        if (state.updateRequestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.updateRequestId = null;
        state.error = action.payload ?? 'Ошибка обновления данных';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isLoading = false;
        state.isAuthChecking = false;
        state.error = null;
        state.updateRequestId = null;
      });
  },
});

export const { setUser, setAuthChecked, clearUserError } = userSlice.actions;

export const { selectUser, selectIsAuthChecked, selectUserLoading, selectUserError } =
  userSlice.selectors;

export default userSlice.reducer;
