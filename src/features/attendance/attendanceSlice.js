
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const saveAttendance = createAsyncThunk(
  "attendance/saveAttendance",
  async (record) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return record;
  }
);

const attendanceSlice = createSlice({
  name: "attendance",

  initialState: {
    records: [],
    loading: false,
    error: null,
  },

  reducers: {
    markAttendance: (state, action) => {
      const { date, subject, studentId, status } = action.payload;

      const existing = state.records.find(
        (record) =>
          record.date === date &&
          record.subject === subject &&
          record.studentId === studentId
      );

      if (existing) {
        existing.status = status;
      } else {
        state.records.push(action.payload);
      }
    },

    updateAttendance: (state, action) => {
      const index = state.records.findIndex(
        (record) => record.id === action.payload.id
      );

      if (index !== -1) {
        state.records[index] = action.payload;
      }
    },

    deleteAttendance: (state, action) => {
      state.records = state.records.filter(
        (record) => record.id !== action.payload
      );
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(saveAttendance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveAttendance.fulfilled, (state, action) => {
        state.loading = false;

        const index = state.records.findIndex(
          (record) =>
            record.date === action.payload.date &&
            record.subject === action.payload.subject &&
            record.studentId === action.payload.studentId
        );

        if (index !== -1) {
          state.records[index] = action.payload;
        } else {
          state.records.push(action.payload);
        }
      })
      .addCase(saveAttendance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const {
  markAttendance,
  updateAttendance,
  deleteAttendance,
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
