
import { createSelector } from "@reduxjs/toolkit";

const selectAttendanceRecords = (state) =>
  state.attendance.records;

export const selectAttendanceSummary = createSelector(
  [selectAttendanceRecords],
  (records) => {
    const summary = {
      total: records.length,
      present: 0,
      absent: 0,
      internship: 0,
      engagement: 0,
    };

    records.forEach((record) => {
      if (record.status === "P") summary.present++;
      if (record.status === "A") summary.absent++;
      if (record.status === "PL") summary.internship++;
      if (record.status === "E") summary.engagement++;
    });

    return summary;
  }
);

export const selectAttendanceByStudent = createSelector(
  [selectAttendanceRecords, (_, studentId) => studentId],
  (records, studentId) =>
    records.filter((record) => record.studentId === studentId)
);

export const selectLowAttendanceStudents = createSelector(
  [
    (state) => state.students.records,
    selectAttendanceRecords,
    (_, threshold = 45) => threshold,
  ],
  (students, records, threshold) => {
    return students.map((student) => {
      const attendance = records.filter(
        (record) => record.studentId === student.id
      );

      const eligible = attendance.filter(
        (record) => record.status === "P" || record.status === "A"
      );

      const present = eligible.filter(
        (record) => record.status === "P"
      ).length;

      const percentage = eligible.length
        ? (present / eligible.length) * 100
        : 0;

      return { ...student, percentage };
    }).filter((student) => student.percentage < threshold);
  }
);
