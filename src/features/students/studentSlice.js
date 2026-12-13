
import { createSlice, createAsyncThunk, createSelector } from "@reduxjs/toolkit";

// Initial student records
const initialStudents = [
  {
    id: "STU001",
    name: "Aarav Sharma",
    department: "Computer Science",
    semester: "6",
    section: "A",
    email: "aarav@example.com",
  },
  {
    id: "STU002",
    name: "Priya Patel",
    department: "Information Technology",
    semester: "6",
    section: "A",
    email: "priya@example.com",
  },
  {
    id: "STU003",
    name: "Rahul Verma",
    department: "Computer Science",
    semester: "4",
    section: "B",
    email: "rahul@example.com",
  },
];

// Async thunk for fetching students
export const fetchStudents = createAsyncThunk(
  "students/fetchStudents",
  async () => {
    // Simulated asynchronous API request
    await new Promise((resolve) => setTimeout(resolve, 500));
    return initialStudents;
  }
);

const studentSlice = createSlice({
  name: "students",

  initialState: {
    records: initialStudents,
    loading: false,
    error: null,
  },

  reducers: {
    addStudent: (state, action) => {
      state.records.push(action.payload);
    },

    updateStudent: (state, action) => {
      const index = state.records.findIndex(
        (student) => student.id === action.payload.id
      );

      if (index !== -1) {
        state.records[index] = action.payload;
      }
    },

    deleteStudent: (state, action) => {
      state.records = state.records.filter(
        (student) => student.id !== action.payload
      );
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.records = action.payload;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const {
  addStudent,
  updateStudent,
  deleteStudent,
} = studentSlice.actions;

export default studentSlice.reducer;

// Memoized selector
export const selectAllStudents = (state) => state.students.records;

export const selectStudentCount = createSelector(
  [selectAllStudents],
  (students) => students.length
);
