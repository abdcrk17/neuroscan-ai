import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const API = import.meta.env.VITE_API_URL || "http://localhost:5051";
const ANALYSES = `${API}/api/analyses`;
const options = { withCredentials: true };
const message = (error) =>
  error.response?.data?.message || error.message || "Une erreur est survenue";

export const createAnalysis = createAsyncThunk(
  "analyses/create",
  async ({ file, patientId, patientAge }, { rejectWithValue }) => {
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("patientId", patientId);
      form.append("patientAge", patientAge);
      const response = await axios.post(ANALYSES, form, options);
      return response.data.analysis;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const fetchAnalyses = createAsyncThunk(
  "analyses/list",
  async (_, { rejectWithValue }) => {
    try {
      return (await axios.get(ANALYSES, options)).data.analyses;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const fetchAnalysis = createAsyncThunk(
  "analyses/detail",
  async (id, { rejectWithValue }) => {
    try {
      return (await axios.get(`${ANALYSES}/${id}`, options)).data.analysis;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const fetchDashboardStats = createAsyncThunk(
  "analyses/stats",
  async (_, { rejectWithValue }) => {
    try {
      return (await axios.get(`${ANALYSES}/stats`, options)).data.stats;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const fetchPatientTimeline = createAsyncThunk(
  "analyses/patientTimeline",
  async (patientId, { rejectWithValue }) => {
    try {
      return (await axios.get(`${ANALYSES}/patients/${patientId}/timeline`, options)).data;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const reviewAnalysis = createAsyncThunk(
  "analyses/review",
  async ({ id, finalClassName, finalConfidence, decision }, { rejectWithValue }) => {
    try {
      return (
        await axios.patch(
          `${ANALYSES}/${id}/review`,
          { finalClassName, finalConfidence, decision },
          options,
        )
      ).data.analysis;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const validateAnalysis = createAsyncThunk(
  "analyses/validate",
  async ({ id, doctorNotes }, { rejectWithValue }) => {
    try {
      return (
        await axios.patch(`${ANALYSES}/${id}/validate`, { doctorNotes }, options)
      ).data.analysis;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);

export const deleteAnalysis = createAsyncThunk(
  "analyses/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${ANALYSES}/${id}`, options);
      return id;
    } catch (error) {
      return rejectWithValue(message(error));
    }
  },
);
