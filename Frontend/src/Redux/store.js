import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./Users/slice";
import analysesReducer from "./Analyses/slice";

const store = configureStore({
  reducer: {
    user: userSlice.reducer,
    analyses: analysesReducer,
  },
});

export default store;
