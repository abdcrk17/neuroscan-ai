import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5051";
const USER = `${API}/user`;

const saveSession = (data, role) => {
  localStorage.setItem("isAuthenticated", "true");
  localStorage.setItem("userRole", role);
  localStorage.setItem("user", JSON.stringify(data.user));
  return data;
};

export const patientLogin = createAsyncThunk(
  "user/Login/patient",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${USER}/patient-login`,
        { email, password },
        { withCredentials: true },
      );
      return saveSession(response.data, "patient");
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Une erreur est survenue",
      );
    }
  },
);

export const docLogin = createAsyncThunk(
  "user/Login/doctor",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${USER}/doc-login`,
        { email, password },
        { withCredentials: true },
      );
      return saveSession(response.data, "medecin");
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Une erreur est survenue",
      );
    }
  },
);

export const patientRegister = createAsyncThunk(
  "user/Register/patient",
  async (
    { nom, prenom, email, password, age, cin, datenaiss },
    { rejectWithValue },
  ) => {
    try {
      const result = await axios.post(`${USER}/patient-register`, {
        nom,
        prenom,
        email,
        password,
        age,
        cin,
        datenaiss,
      });
      return result.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Une erreur est survenue",
      );
    }
  },
);

export const docRegister = createAsyncThunk(
  "user/Register/doctor",
  async (
    { nom, prenom, email, password, specialite, nbrOrdre },
    { rejectWithValue },
  ) => {
    try {
      const result = await axios.post(`${USER}/doc-register`, {
        nom,
        prenom,
        email,
        password,
        specialite,
        nbrOrdre,
      });
      return result.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Une erreur est survenue",
      );
    }
  },
);

export const logout = createAsyncThunk(
  "user/logout",
  async (_, { rejectWithValue }) => {
    try {
      const result = await axios.post(
        `${USER}/logout`,
        {},
        { withCredentials: true },
      );
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("userRole");
      localStorage.removeItem("user");
      return result.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Une erreur est survenue",
      );
    }
  },
);

export const restoreSession = createAsyncThunk(
  "user/session",
  async (_, { rejectWithValue }) => {
    try {
      const result = await axios.get(`${USER}/me`, { withCredentials: true });
      return saveSession(result.data, result.data.user.role);
    } catch (error) {
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("userRole");
      localStorage.removeItem("user");
      return rejectWithValue(error.response?.data?.message || "Session invalide");
    }
  },
);

export const updateProfile = createAsyncThunk(
  "user/updateProfile",
  async (profile, { rejectWithValue }) => {
    try {
      const result = await axios.patch(`${USER}/profile`, profile, {
        withCredentials: true,
      });
      return saveSession(result.data, result.data.user.role);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Mise à jour impossible");
    }
  },
);

export const updatePassword = createAsyncThunk(
  "user/updatePassword",
  async (passwords, { rejectWithValue }) => {
    try {
      return (
        await axios.patch(`${USER}/password`, passwords, {
          withCredentials: true,
        })
      ).data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Mise à jour impossible");
    }
  },
);

export const updatePreferences = createAsyncThunk(
  "user/updatePreferences",
  async (preferences, { rejectWithValue }) => {
    try {
      const result = await axios.patch(`${USER}/preferences`, preferences, {
        withCredentials: true,
      });
      return saveSession(result.data, result.data.user.role);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Mise à jour impossible");
    }
  },
);

export const fetchPatients = createAsyncThunk(
  "user/fetchPatients",
  async (_, { rejectWithValue }) => {
    try {
      const result = await axios.get(`${USER}/patients`, {
        withCredentials: true,
      });
      return result.data.patients;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Impossible de charger les patients",
      );
    }
  },
);
