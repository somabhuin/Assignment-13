
import { configureStore } from "@reduxjs/toolkit";

import studentReducer from "../features/students/studentSlice";
import attendanceReducer from "../features/attendance/attendanceSlice";

import loggerMiddleware from "./loggerMiddleware";

const STORAGE_KEY = "assignment13State";

const loadState = () => {
  try {
    const savedState = localStorage.getItem(STORAGE_KEY);
    return savedState ? JSON.parse(savedState) : undefined;
  } catch (error) {
    console.error("Failed to load saved state:", error);
    return undefined;
  }
};

export const store = configureStore({
  reducer: {
    students: studentReducer,
    attendance: attendanceReducer,
  },

  preloadedState: loadState(),

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(loggerMiddleware),
});

store.subscribe(() => {
  try {
    const state = store.getState();

    const stateToSave = {
      students: state.students,
      attendance: state.attendance,
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(stateToSave)
    );
  } catch (error) {
    console.error("State persistence failed:", error);
  }
});
