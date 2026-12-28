import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./Dashboard.css";

import { searchCandidates } from "../services/candidateService";
import type { Candidate } from "../services/candidateService";

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchType, setSearchType] = useState("name");
  const [searchValue, setSearchValue] = useState("");

  const [selectedEducations, setSelectedEducations] = useState<string[]>([]);
const [showEducationOptions, setShowEducationOptions] = useState(false);

  const fetchCandidates = async (
    type: string = searchType,
    value: string = searchValue
  ) => {
    setLoading(true);
    setError("");

    try {
      const trimmedValue = value.trim();

      const data = await searchCandidates({
        name: type === "name" ? trimmedValue || undefined : undefined,

        location:
          type === "location" ? trimmedValue || undefined : undefined,

        educations:
  type === "education" ? selectedEducations : undefined,

        gender:
          type === "gender" ? trimmedValue || undefined : undefined,

        minAge:
          type === "age" && trimmedValue !== ""
            ? Number(trimmedValue)
            : undefined,

        maxAge:
          type === "age" && trimmedValue !== ""
            ? Number(trimmedValue)
            : undefined,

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
          : "Unable to fetch candidates."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates("name", "");
  }, []);

  const handleSearch = () => {
    if (searchType === "age" && searchValue.trim() !== "") {
      const age = Number(searchValue);

      if (!Number.isInteger(age) || age < 0) {
        setError("Please enter a valid age.");
        return;
      }
    }

    if (
  searchType === "education" &&
  selectedEducations.length === 0
) {
  setError("Please select at least one education option.");
  return;
}
    setShowEducationOptions(false);
    fetchCandidates();
  };

  const handleClear = () => {
  setSearchType("name");
  setSearchValue("");
  setSelectedEducations([]);
  setShowEducationOptions(false);
  fetchCandidates("name", "");
};

  return (
    <div>
      <Navbar onLogout={onLogout} />

      <div className="dashboard-container">
        <h1>Candidate Dashboard</h1>
        <p>Manage and search candidates in your organization.</p>
        <h2>Candidate List</h2>       
<div className="search-section">
  <div className="search-toolbar">

    <div className="filter-control">
      <span className="filter-icon">☷</span>

      <select
        value={searchType}
        onChange={(event) => {
          const selectedType = event.target.value;
          setSearchType(selectedType);
          setSearchValue("");
          setSelectedEducations([]);
          setShowEducationOptions(selectedType === "education");
        }}
        aria-label="Select search filter"
      >
        <option value="name">Name</option>
        <option value="location">Location</option>
        <option value="gender">Gender</option>
        <option value="education">Education</option>
        <option value="age">Age</option>
      </select>

      <span className="dropdown-icon">▾</span>

      {searchType === "education" && showEducationOptions && (
        <div className="education-dropdown-menu">
          {["B.Tech", "M.Tech", "MBA", "MCA", "PhD"].map(
            (education) => (
              <label key={education}>
                <input
                  type="checkbox"
                  checked={selectedEducations.includes(education)}
                  onChange={(event) => {
                    if (event.target.checked) {
                      setSelectedEducations([
                        ...selectedEducations,
                        education,
                      ]);
                    } else {
                      setSelectedEducations(
                        selectedEducations.filter(
                          (item) => item !== education
                        )
                      );
                    }
                  }}
                />
                {education}
              </label>
            )
          )}
        </div>
      )}
    </div>

    {searchType === "education" ? (
      <div className="education-selection-count">
        {selectedEducations.length} selected
      </div>
    ) : (
      <input
        type={searchType === "age" ? "number" : "text"}
        placeholder={`Search by ${searchType}...`}
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            handleSearch();
          }
        }}
        min={searchType === "age" ? "0" : undefined}
      />
    )}

    <button
      className="search-button"
      onClick={handleSearch}
      disabled={loading}
    >
      Search
    </button>

    <button
      className="clear-button"
      onClick={handleClear}
      disabled={loading}
    >
      Clear
    </button>

  </div>
</div>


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
                    <td colSpan={6}>No candidates found.</td>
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