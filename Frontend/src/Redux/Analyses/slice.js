import { createSlice } from "@reduxjs/toolkit";
import {
  createAnalysis,
  deleteAnalysis,
  fetchAnalyses,
  fetchAnalysis,
  fetchDashboardStats,
  fetchPatientTimeline,
  reviewAnalysis,
  validateAnalysis,
} from "./actions";

const analysisSlice = createSlice({
  name: "analyses",
  initialState: {
    items: [],
    current: null,
    stats: null,
    patientTimeline: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnalyses.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAnalysis.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchPatientTimeline.fulfilled, (state, action) => {
        state.loading = false;
        state.patientTimeline = action.payload;
      })
      .addCase(createAnalysis.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
        state.items.unshift(action.payload);
      })
      .addCase(reviewAnalysis.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
        const index = state.items.findIndex((item) => item._id === action.payload._id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(validateAnalysis.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
        const index = state.items.findIndex((item) => item._id === action.payload._id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(deleteAnalysis.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((item) => item._id !== action.payload);
      })
      .addMatcher(
        (action) => action.type.startsWith("analyses/") && action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action) => action.type.startsWith("analyses/") && action.type.endsWith("/rejected"),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        },
      );
  },
});

export default analysisSlice.reducer;
