
import { Link } from "react-router-dom";

const assignments = [
  "Personal Portfolio",
  "Student Information Management",
  "Employee Directory",
  "Weather Dashboard",
  "Online Shopping Cart",
  "Task Manager",
  "Authentication System",
  "Expense Tracker",
  "Blog Application",
  "Movie Search Application",
  "React Analytics Dashboard",
  "Redux E-Commerce Application",
  "Student Attendance Management"
];

function Home() {
  return (
    <div className="home">
      <h1>React Development Assignments</h1>
      <p>Explore all 13 React and Redux projects.</p>

      <div className="assignment-grid">
        {assignments.map((name, index) => (
          <div className="assignment-card" key={index}>
            <span>Assignment {index + 1}</span>
            <h3>{name}</h3>
            <Link to={`/assignment/${index + 1}`}>
              Explore Project →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
