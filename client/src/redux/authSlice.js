import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  loading: false,
  wishlistCount: 0,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
    },
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.loading = false;
      state.wishlistCount = action.payload.user?.wishlist?.length || 0;
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
    },
    loginError: (state) => {
      state.loading = false;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.wishlistCount = 0;
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.wishlistCount = action.payload?.wishlist?.length || 0;
      localStorage.setItem('user', JSON.stringify(action.payload));
    },
    updateWishlistCount: (state, action) => {
      state.wishlistCount = action.payload;
    },
  },
});

export const { loginStart, loginSuccess, loginError, logout, setUser, updateWishlistCount } =
  authSlice.actions;

export default authSlice.reducer;
