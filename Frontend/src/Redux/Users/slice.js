import { createSlice } from "@reduxjs/toolkit";
import {
  docLogin,
  docRegister,
  patientLogin,
  patientRegister,
  logout,
  restoreSession,
  updatePassword,
  updatePreferences,
  updateProfile,
  fetchPatients,
} from "./actions";

const savedUser = localStorage.getItem("user");
const initialState = {
  loading: false,
  error: null,
  user: savedUser ? JSON.parse(savedUser) : null,
  authenticated: localStorage.getItem("isAuthenticated") === "true",
  patients: [],
  patientsLoading: false,
  patientsError: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Patient Login
      .addCase(patientLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(patientLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.authenticated = true;
      })
      .addCase(patientLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Doctor Login
      .addCase(docLogin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(docLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.authenticated = true;
      })
      .addCase(docLogin.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Patient Register
      .addCase(patientRegister.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(patientRegister.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(patientRegister.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Doctor Register
      .addCase(docRegister.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(docRegister.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(docRegister.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logout.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.authenticated = false;
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.authenticated = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.authenticated = false;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.error = null;
      })
      .addCase(updatePreferences.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.error = null;
      })
      .addCase(updatePassword.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchPatients.pending, (state) => {
        state.patientsLoading = true;
        state.patientsError = null;
      })
      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.patientsLoading = false;
        state.patients = action.payload;
      })
      .addCase(fetchPatients.rejected, (state, action) => {
        state.patientsLoading = false;
        state.patientsError = action.payload;
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("user/update") && action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action) =>
          action.type.startsWith("user/update") && action.type.endsWith("/rejected"),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export default userSlice;
