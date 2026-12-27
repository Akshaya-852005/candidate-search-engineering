import Navbar from "../components/Navbar";
import "./Dashboard.css";

function Dashboard() {
  return (
    <div>
      <Navbar />

      <div className="dashboard-container">
        <h1>Candidate Dashboard</h1>
        <p>Manage and search candidates in your organization.</p>
      </div>
    </div>
  );
}

export default Dashboard;