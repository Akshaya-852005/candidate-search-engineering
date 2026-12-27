import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./Dashboard.css";

import { searchCandidates } from "../services/candidateService";
import type { Candidate } from "../services/candidateService";

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const data = await searchCandidates({
          pageNumber: 1,
          pageSize: 10,
          sortBy: "id",
          sortOrder: "asc",
        });

        setCandidates(data.candidates);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load candidates."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCandidates();
  }, []);

  return (
    <div>
      <Navbar onLogout={onLogout} />

      <div className="dashboard-container">
        <h1>Candidate Dashboard</h1>
        <p>Manage and search candidates in your organization.</p>

        <h2>Candidate List</h2>

        {loading && <p>Loading candidates...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && (
          <div className="candidate-table-container">
            <table className="candidate-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Location</th>
                  <th>Education</th>
                </tr>
              </thead>

              <tbody>
                {candidates.length > 0 ? (
                  candidates.map((candidate) => (
                    <tr key={candidate.id}>
                      <td>{candidate.id}</td>
                      <td>{candidate.name}</td>
                      <td>{candidate.age}</td>
                      <td>{candidate.gender}</td>
                      <td>{candidate.location}</td>
                      <td>{candidate.education}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6}>
                      No candidates found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;