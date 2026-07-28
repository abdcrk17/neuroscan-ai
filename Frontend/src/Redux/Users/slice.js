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
  fetchAllUsers,
  createManagedUser,
  updateManagedUser,
  deleteManagedUser,
  resetManagedPassword,
  fetchLogs,
  fetchBans,
  createBan,
  unban,
  deleteBan,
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
  allUsers: [],
  logs: [],
  bans: [],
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
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.allUsers = action.payload;
      })
      .addCase(createManagedUser.fulfilled, (state, action) => {
        state.allUsers.unshift(action.payload);
      })
      .addCase(updateManagedUser.fulfilled, (state, action) => {
        const index = state.allUsers.findIndex((item) => item._id === action.payload._id);
        if (index >= 0) state.allUsers[index] = action.payload;
      })
      .addCase(deleteManagedUser.fulfilled, (state, action) => {
        state.allUsers = state.allUsers.filter((item) => item._id !== action.payload);
      })
      .addCase(resetManagedPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchLogs.fulfilled, (state, action) => {
        state.logs = action.payload;
      })
      .addCase(fetchBans.fulfilled, (state, action) => {
        state.bans = action.payload;
      })
      .addCase(createBan.fulfilled, (state, action) => {
        state.bans.unshift(action.payload);
      })
      .addCase(unban.fulfilled, (state, action) => {
        const index = state.bans.findIndex((item) => item._id === action.payload._id);
        if (index >= 0) state.bans[index] = action.payload;
      })
      .addCase(deleteBan.fulfilled, (state, action) => {
        state.bans = state.bans.filter((item) => item._id !== action.payload);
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
