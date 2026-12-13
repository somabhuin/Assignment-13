import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addStudent,
  updateStudent,
  deleteStudent,
} from "../features/students/studentSlice";
import { markAttendance } from "../features/attendance/attendanceSlice";
import { selectAttendanceSummary } from "../features/attendance/attendanceSelectors";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import "./Assignment13.css";

const emptyStudent = {
  id: "",
  name: "",
  department: "Computer Science",
  semester: "6",
  section: "A",
  email: "",
};

const statusLabels = {
  P: "Present",
  A: "Absent",
  PL: "Internship Placed",
  E: "Official Engagement",
};

const chartColors = ["#16a34a", "#ef4444", "#3b82f6", "#f59e0b"];

function Assignment13() {
  const dispatch = useDispatch();

  const students = useSelector((state) => state.students.records);
  const attendance = useSelector((state) => state.attendance.records);
  const summary = useSelector(selectAttendanceSummary);

  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [subject, setSubject] = useState("React Development");
  const [attendanceSemester, setAttendanceSemester] = useState("");
  const [attendanceSection, setAttendanceSection] = useState("");
  const [statuses, setStatuses] = useState({});

  const [studentForm, setStudentForm] = useState(emptyStudent);
  const [editing, setEditing] = useState(false);

  const [threshold, setThreshold] = useState(45);
  const [reportType, setReportType] = useState("daily");
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [reportMonth, setReportMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const departments = useMemo(
    () => [...new Set(students.map((student) => student.department))].sort(),
    [students]
  );
  const semesters = useMemo(
    () => [...new Set(students.map((student) => student.semester))].sort(
      (a, b) => Number(a) - Number(b)
    ),
    [students]
  );
  const sections = useMemo(
    () => [...new Set(students.map((student) => student.section))].sort(),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        `${student.name} ${student.id} ${student.email}`
          .toLowerCase()
          .includes(query);

      return (
        matchesSearch &&
        (!departmentFilter || student.department === departmentFilter) &&
        (!semesterFilter || student.semester === semesterFilter) &&
        (!sectionFilter || student.section === sectionFilter)
      );
    });
  }, [
    students,
    search,
    departmentFilter,
    semesterFilter,
    sectionFilter,
  ]);

  const getStudentAttendance = (studentId) => {
    const eligibleRecords = attendance.filter(
      (record) =>
        record.studentId === studentId &&
        (record.status === "P" || record.status === "A")
    );

    if (eligibleRecords.length === 0) return null;

    const presentRecords = eligibleRecords.filter(
      (record) => record.status === "P"
    ).length;

    return Math.round((presentRecords / eligibleRecords.length) * 100);
  };

  const lowAttendanceStudents = useMemo(
    () =>
      students
        .map((student) => ({
          ...student,
          percentage: getStudentAttendance(student.id),
        }))
        .filter(
          (student) =>
            student.percentage !== null &&
            student.percentage < threshold
        ),
    [students, attendance, threshold]
  );

  const reportRecords = useMemo(
    () =>
      attendance.filter((record) =>
        reportType === "daily"
          ? record.date === reportDate
          : record.date.startsWith(reportMonth)
      ),
    [attendance, reportType, reportDate, reportMonth]
  );

  const chartData = useMemo(
    () => [
      {
        name: "Present",
        value: attendance.filter((record) => record.status === "P").length,
      },
      {
        name: "Absent",
        value: attendance.filter((record) => record.status === "A").length,
      },
      {
        name: "Internship",
        value: attendance.filter((record) => record.status === "PL").length,
      },
      {
        name: "Engagement",
        value: attendance.filter((record) => record.status === "E").length,
      },
    ],
    [attendance]
  );

  const studentChartData = useMemo(
    () =>
      students
        .map((student) => ({
          name: student.name,
          percentage: getStudentAttendance(student.id),
        }))
        .filter((student) => student.percentage !== null),
    [students, attendance]
  );

  const attendanceStudents = students.filter(
    (student) =>
      (!attendanceSemester || student.semester === attendanceSemester) &&
      (!attendanceSection || student.section === attendanceSection)
  );

  const saveStudent = (event) => {
    event.preventDefault();

    const cleanStudent = {
      ...studentForm,
      id: studentForm.id.trim(),
      name: studentForm.name.trim(),
      email: studentForm.email.trim(),
    };

    if (!cleanStudent.id || !cleanStudent.name || !cleanStudent.email) {
      alert("Please complete all student details.");
      return;
    }

    if (
      !editing &&
      students.some(
        (student) =>
          student.id.toLowerCase() === cleanStudent.id.toLowerCase()
      )
    ) {
      alert("Student ID already exists.");
      return;
    }

    dispatch(editing ? updateStudent(cleanStudent) : addStudent(cleanStudent));
    setStudentForm({ ...emptyStudent });
    setEditing(false);
  };

  const editStudent = (student) => {
    setStudentForm({ ...student });
    setEditing(true);
    setActiveTab("Students");
  };

  const cancelEdit = () => {
    setStudentForm({ ...emptyStudent });
    setEditing(false);
  };

  const removeStudent = (studentId) => {
    if (window.confirm("Delete this student?")) {
      dispatch(deleteStudent(studentId));
    }
  };

  const saveAttendance = (studentId) => {
    const status = statuses[studentId];

    if (!status) {
      alert("Select an attendance status first.");
      return;
    }

    const id = `${date}_${subject}_${studentId}`;

    dispatch(
      markAttendance({
        id,
        date,
        subject,
        studentId,
        status,
      })
    );

    setStatuses((current) => {
      const next = { ...current };
      delete next[studentId];
      return next;
    });
  };

  const exportCSV = (records, filename) => {
    const rows = [
      ["Date", "Subject", "Student ID", "Student Name", "Status"],
      ...records.map((record) => [
        record.date,
        record.subject,
        record.studentId,
        students.find((student) => student.id === record.studentId)?.name ||
          "Unknown",
        statusLabels[record.status] || record.status,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const clearStudentFilters = () => {
    setSearch("");
    setDepartmentFilter("");
    setSemesterFilter("");
    setSectionFilter("");
  };

  const resetAttendanceSelection = (nextDate, nextSubject) => {
    setDate(nextDate);
    setSubject(nextSubject);
    setStatuses({});
  };

  return (
    <div className="attendance-app">
      <aside className="attendance-sidebar">
        <h2>EduTrack</h2>
        <p>Attendance Management</p>

        {["Overview", "Students", "Attendance", "Reports"].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "active" : ""}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </aside>

      <main className="attendance-main">
        <header className="attendance-header">
          <div>
            <h1>{activeTab}</h1>
            <p>Student Attendance Management System</p>
          </div>
          <span>Admin Panel</span>
        </header>

        {activeTab === "Overview" && (
          <>
            <div className="attendance-stats">
              <div className="stat-card">
                <span>Total Students</span>
                <h2>{students.length}</h2>
              </div>
              <div className="stat-card">
                <span>Attendance Records</span>
                <h2>{summary.total}</h2>
              </div>
              <div className="stat-card">
                <span>Present Records</span>
                <h2>{summary.present}</h2>
              </div>
              <div className="stat-card">
                <span>Absent Records</span>
                <h2>{summary.absent}</h2>
              </div>
            </div>

            <section className="attendance-panel">
              <h2>Attendance Distribution</h2>
              {attendance.length === 0 ? (
                <p>No attendance data available yet. Mark attendance to see analytics.</p>
              ) : (
                <div className="analytics-grid">
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          label
                        >
                          {chartData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={chartColors[index % chartColors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="chart-container">
                    <h3>Student Attendance Percentage</h3>
                    {studentChartData.length === 0 ? (
                      <p>No present/absent records available.</p>
                    ) : (
                      <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={studentChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis
                            dataKey="name"
                            interval={0}
                            angle={-25}
                            textAnchor="end"
                            height={75}
                          />
                          <YAxis domain={[0, 100]} />
                          <Tooltip formatter={(value) => `${value}%`} />
                          <Bar
                            dataKey="percentage"
                            name="Attendance"
                            fill="#2563eb"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              )}
            </section>

            <section className="attendance-panel">
              <h2>Student Overview</h2>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Semester</th>
                      <th>Section</th>
                      <th>Attendance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => {
                      const percentage = getStudentAttendance(student.id);
                      return (
                        <tr key={student.id}>
                          <td>{student.id}</td>
                          <td>{student.name}</td>
                          <td>{student.department}</td>
                          <td>{student.semester}</td>
                          <td>{student.section}</td>
                          <td>
                            {percentage === null ? "No data" : `${percentage}%`}
                          </td>
                        </tr>
                      );
                    })}
                    {students.length === 0 && (
                      <tr>
                        <td colSpan="6">No students added yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeTab === "Students" && (
          <>
            <section className="attendance-panel">
              <h2>{editing ? "Edit Student" : "Add New Student"}</h2>
              <form className="student-form" onSubmit={saveStudent}>
                <input
                  placeholder="Student ID"
                  value={studentForm.id}
                  disabled={editing}
                  required
                  onChange={(event) =>
                    setStudentForm({
                      ...studentForm,
                      id: event.target.value,
                    })
                  }
                />
                <input
                  placeholder="Student Name"
                  value={studentForm.name}
                  required
                  onChange={(event) =>
                    setStudentForm({
                      ...studentForm,
                      name: event.target.value,
                    })
                  }
                />
                <input
                  placeholder="Email"
                  type="email"
                  value={studentForm.email}
                  required
                  onChange={(event) =>
                    setStudentForm({
                      ...studentForm,
                      email: event.target.value,
                    })
                  }
                />
                <select
                  value={studentForm.department}
                  onChange={(event) =>
                    setStudentForm({
                      ...studentForm,
                      department: event.target.value,
                    })
                  }
                >
                  <option>Computer Science</option>
                  <option>Information Technology</option>
                  <option>Mechanical</option>
                  <option>Electrical</option>
                  <option>Civil</option>
                </select>
                <select
                  value={studentForm.semester}
                  onChange={(event) =>
                    setStudentForm({
                      ...studentForm,
                      semester: event.target.value,
                    })
                  }
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
                    <option key={number} value={String(number)}>
                      Semester {number}
                    </option>
                  ))}
                </select>
                <select
                  value={studentForm.section}
                  onChange={(event) =>
                    setStudentForm({
                      ...studentForm,
                      section: event.target.value,
                    })
                  }
                >
                  <option>A</option>
                  <option>B</option>
                  <option>C</option>
                </select>
                <button type="submit">
                  {editing ? "Update Student" : "Add Student"}
                </button>
                {editing && (
                  <button type="button" onClick={cancelEdit}>
                    Cancel
                  </button>
                )}
              </form>
            </section>

            <section className="attendance-panel">
              <h2>Student Records ({filteredStudents.length})</h2>
              <input
                className="search-input"
                placeholder="Search by name, student ID or email..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <div className="advanced-filters">
                <select
                  value={departmentFilter}
                  onChange={(event) => setDepartmentFilter(event.target.value)}
                >
                  <option value="">All Departments</option>
                  {departments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>

                <select
                  value={semesterFilter}
                  onChange={(event) => setSemesterFilter(event.target.value)}
                >
                  <option value="">All Semesters</option>
                  {semesters.map((semester) => (
                    <option key={semester} value={semester}>
                      Semester {semester}
                    </option>
                  ))}
                </select>

                <select
                  value={sectionFilter}
                  onChange={(event) => setSectionFilter(event.target.value)}
                >
                  <option value="">All Sections</option>
                  {sections.map((section) => (
                    <option key={section} value={section}>
                      Section {section}
                    </option>
                  ))}
                </select>

                <button type="button" onClick={clearStudentFilters}>
                  Clear Filters
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Semester</th>
                      <th>Section</th>
                      <th>Email</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id}>
                        <td>{student.id}</td>
                        <td>{student.name}</td>
                        <td>{student.department}</td>
                        <td>{student.semester}</td>
                        <td>{student.section}</td>
                        <td>{student.email}</td>
                        <td>
                          <button onClick={() => editStudent(student)}>
                            Edit
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => removeStudent(student.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredStudents.length === 0 && (
                      <tr>
                        <td colSpan="7">No matching students found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activeTab === "Attendance" && (
          <section className="attendance-panel">
            <h2>Mark Class Attendance</h2>

            <div className="attendance-filters">
              <label>
                Date
                <input
                  type="date"
                  value={date}
                  onChange={(event) =>
                    resetAttendanceSelection(event.target.value, subject)
                  }
                />
              </label>

              <label>
                Subject
                <select
                  value={subject}
                  onChange={(event) =>
                    resetAttendanceSelection(date, event.target.value)
                  }
                >
                  <option>React Development</option>
                  <option>Java Programming</option>
                  <option>Database Management</option>
                  <option>Operating Systems</option>
                  <option>Computer Networks</option>
                </select>
              </label>

              <label>
                Semester
                <select
                  value={attendanceSemester}
                  onChange={(event) => {
                    setAttendanceSemester(event.target.value);
                    setStatuses({});
                  }}
                >
                  <option value="">All Semesters</option>
                  {semesters.map((semester) => (
                    <option key={semester} value={semester}>
                      Semester {semester}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Section
                <select
                  value={attendanceSection}
                  onChange={(event) => {
                    setAttendanceSection(event.target.value);
                    setStatuses({});
                  }}
                >
                  <option value="">All Sections</option>
                  {sections.map((section) => (
                    <option key={section} value={section}>
                      Section {section}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>ID</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceStudents.map((student) => {
                    const existing = attendance.find(
                      (record) =>
                        record.date === date &&
                        record.subject === subject &&
                        record.studentId === student.id
                    );

                    return (
                      <tr key={student.id}>
                        <td>{student.name}</td>
                        <td>{student.id}</td>
                        <td>
                          <select
                            value={
                              statuses[student.id] ?? existing?.status ?? ""
                            }
                            onChange={(event) =>
                              setStatuses((current) => ({
                                ...current,
                                [student.id]: event.target.value,
                              }))
                            }
                          >
                            <option value="">Select</option>
                            <option value="P">Present</option>
                            <option value="A">Absent</option>
                            <option value="PL">Internship Placed</option>
                            <option value="E">Official Engagement</option>
                          </select>
                        </td>
                        <td>
                          <button
                            onClick={() => saveAttendance(student.id)}
                          >
                            {existing ? "Update" : "Save"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {attendanceStudents.length === 0 && (
                    <tr>
                      <td colSpan="4">
                        No students match this semester and section.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "Reports" && (
          <>
            <section className="attendance-panel">
              <h2>Attendance Reports</h2>
              <div className="attendance-filters">
                <label>
                  Report Type
                  <select
                    value={reportType}
                    onChange={(event) => setReportType(event.target.value)}
                  >
                    <option value="daily">Daily Report</option>
                    <option value="monthly">Monthly Report</option>
                  </select>
                </label>

                {reportType === "daily" ? (
                  <label>
                    Select Date
                    <input
                      type="date"
                      value={reportDate}
                      onChange={(event) => setReportDate(event.target.value)}
                    />
                  </label>
                ) : (
                  <label>
                    Select Month
                    <input
                      type="month"
                      value={reportMonth}
                      onChange={(event) => setReportMonth(event.target.value)}
                    />
                  </label>
                )}
              </div>

              <div className="attendance-stats">
                {Object.entries(statusLabels).map(([status, label]) => (
                  <div className="stat-card" key={status}>
                    <span>{label}</span>
                    <h2>
                      {
                        reportRecords.filter(
                          (record) => record.status === status
                        ).length
                      }
                    </h2>
                  </div>
                ))}
              </div>

              <button
                onClick={() =>
                  exportCSV(
                    reportRecords,
                    `${reportType}-attendance-report.csv`
                  )
                }
                disabled={reportRecords.length === 0}
              >
                Export This Report CSV
              </button>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Subject</th>
                      <th>Student ID</th>
                      <th>Student Name</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportRecords.map((record) => (
                      <tr key={record.id}>
                        <td>{record.date}</td>
                        <td>{record.subject}</td>
                        <td>{record.studentId}</td>
                        <td>
                          {students.find(
                            (student) => student.id === record.studentId
                          )?.name || "Unknown"}
                        </td>
                        <td>{statusLabels[record.status] || record.status}</td>
                      </tr>
                    ))}
                    {reportRecords.length === 0 && (
                      <tr>
                        <td colSpan="5">
                          No attendance records found for this period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="attendance-panel">
              <h2>Low Attendance Monitoring</h2>
              <label>
                Minimum attendance threshold: {threshold}%
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={threshold}
                  onChange={(event) =>
                    setThreshold(Number(event.target.value))
                  }
                />
              </label>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>ID</th>
                      <th>Attendance</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowAttendanceStudents.map((student) => (
                      <tr key={student.id}>
                        <td>{student.name}</td>
                        <td>{student.id}</td>
                        <td>{student.percentage}%</td>
                        <td>
                          <span className="low-attendance">
                            Below Threshold
                          </span>
                        </td>
                      </tr>
                    ))}
                    {lowAttendanceStudents.length === 0 && (
                      <tr>
                        <td colSpan="4">
                          No students below the selected threshold.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="attendance-panel">
              <h2>Individual Attendance Report</h2>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Attendance Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => {
                      const percentage = getStudentAttendance(student.id);
                      return (
                        <tr key={student.id}>
                          <td>{student.id}</td>
                          <td>{student.name}</td>
                          <td>{student.department}</td>
                          <td>
                            {percentage === null ? "No data" : `${percentage}%`}
                          </td>
                        </tr>
                      );
                    })}
                    {students.length === 0 && (
                      <tr>
                        <td colSpan="4">No students added yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <button
                onClick={() =>
                  exportCSV(attendance, "all-attendance-records.csv")
                }
                disabled={attendance.length === 0}
              >
                Export All Attendance CSV
              </button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Assignment13;
