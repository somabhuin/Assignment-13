
import { createSelector } from "@reduxjs/toolkit";

const selectStudents = (state) => state.students.records;

export const selectFilteredStudents = createSelector(
  [
    selectStudents,
    (state, filters) => filters,
  ],
  (students, filters = {}) => {
    const { search = "", department = "", semester = "", section = "" } = filters;

    return students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.id.toLowerCase().includes(search.toLowerCase());

      return (
        matchesSearch &&
        (!department || student.department === department) &&
        (!semester || student.semester === semester) &&
        (!section || student.section === section)
      );
    });
  }
);
