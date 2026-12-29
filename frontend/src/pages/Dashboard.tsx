
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./Dashboard.css";

import {
  searchCandidates,
  createCandidate,
} from "../services/candidateService";

import type { Candidate } from "../services/candidateService";

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search states
  const [searchType, setSearchType] = useState("name");
  const [searchValue, setSearchValue] = useState("");

  const [minAgeValue, setMinAgeValue] = useState("");
  const [maxAgeValue, setMaxAgeValue] = useState("");

  const [createdFrom, setCreatedFrom] = useState("");
  const [createdTo, setCreatedTo] = useState("");

  const [lastLoginFrom, setLastLoginFrom] = useState("");
  const [lastLoginTo, setLastLoginTo] = useState("");

  const [selectedEducations, setSelectedEducations] = useState<string[]>([]);
  const [showEducationOptions, setShowEducationOptions] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Menu and Add Candidate states
  const [showAddForm, setShowAddForm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const [newCandidate, setNewCandidate] = useState({
    name: "",
    age: "",
    gender: "",
    location: "",
    education: "",
  });

  // Fetch candidates
  const fetchCandidates = async (
    type: string = searchType,
    value: string = searchValue,
    page: number = currentPage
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

        createdFrom:
          type === "createdDate" ? createdFrom || undefined : undefined,

        createdTo:
          type === "createdDate" ? createdTo || undefined : undefined,

        lastLoginFrom:
          type === "lastLoginDate" ? lastLoginFrom || undefined : undefined,

        lastLoginTo:
          type === "lastLoginDate" ? lastLoginTo || undefined : undefined,

        gender:
          type === "gender" ? trimmedValue || undefined : undefined,

        minAge:
          type === "age" && minAgeValue !== ""
            ? Number(minAgeValue)
            : undefined,

        maxAge:
          type === "age" && maxAgeValue !== ""
            ? Number(maxAgeValue)
            : undefined,

        pageNumber: page,
        pageSize: pageSize,
        sortBy: "id",
        sortOrder: "asc",
      });

      setCandidates(data.candidates);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPages);
      setCurrentPage(data.pageNumber);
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

  // Add candidate
  const handleAddCandidate = async () => {
    if (
      !newCandidate.name.trim() ||
      !newCandidate.age ||
      !newCandidate.gender ||
      !newCandidate.location.trim() ||
      !newCandidate.education.trim()
    ) {
      setError("Please fill in all candidate details.");
      return;
    }

    const age = Number(newCandidate.age);

    if (!Number.isInteger(age) || age < 0 || age > 70) {
      setError("Please enter a valid age between 0 and 70.");
      return;
    }

    try {
      setError("");

      await createCandidate({
        name: newCandidate.name.trim(),
        age,
        gender: newCandidate.gender,
        location: newCandidate.location.trim(),
        education: newCandidate.education.trim(),
      });

      setNewCandidate({
        name: "",
        age: "",
        gender: "",
        location: "",
        education: "",
      });

      setShowAddForm(false);

      alert("Candidate added successfully!");

      // Refresh the candidate list
      fetchCandidates("name", "", 1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to add candidate."
      );
    }
  };

  // Generate visible page numbers
const getVisiblePages = () => {
  const pages: number[] = [];

  const startPage = Math.max(1, currentPage - 3);
  const endPage = Math.min(totalPages, currentPage + 3);

  for (let page = startPage; page <= endPage; page++) {
    pages.push(page);
  }

  return pages;
};

  // Pagination
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);
    fetchCandidates(searchType, searchValue, page);
  };

  // Initial fetch
  useEffect(() => {
    fetchCandidates("name", "");
  }, []);

  // Search candidates
  const handleSearch = () => {
    if (searchType === "age") {
      const minAge =
        minAgeValue === "" ? undefined : Number(minAgeValue);

      const maxAge =
        maxAgeValue === "" ? undefined : Number(maxAgeValue);

      if (
        (minAge !== undefined &&
          (!Number.isInteger(minAge) || minAge < 0)) ||
        (maxAge !== undefined &&
          (!Number.isInteger(maxAge) || maxAge < 0))
      ) {
        setError("Please enter valid ages.");
        return;
      }

      if (minAge === undefined && maxAge === undefined) {
        setError("Please enter at least one age value.");
        return;
      }

      if (
        minAge !== undefined &&
        maxAge !== undefined &&
        minAge > maxAge
      ) {
        setError("Minimum age cannot be greater than maximum age.");
        return;
      }
    }

    if (searchType === "createdDate") {
      if (!createdFrom && !createdTo) {
        setError("Please select at least one created date.");
        return;
      }

      if (createdFrom && createdTo && createdFrom > createdTo) {
        setError("Created From date cannot be later than Created To date.");
        return;
      }
    }

    if (searchType === "lastLoginDate") {
      if (!lastLoginFrom && !lastLoginTo) {
        setError("Please select at least one last login date.");
        return;
      }

      if (
        lastLoginFrom &&
        lastLoginTo &&
        lastLoginFrom > lastLoginTo
      ) {
        setError("Last Login From date cannot be later than Last Login To date.");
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
    setCurrentPage(1);
    fetchCandidates(searchType, searchValue, 1);
  };

  // Clear filters
  const handleClear = () => {
    setSearchType("name");
    setSearchValue("");
    setMinAgeValue("");
    setMaxAgeValue("");
    setCreatedFrom("");
    setCreatedTo("");
    setLastLoginFrom("");
    setLastLoginTo("");
    setSelectedEducations([]);
    setShowEducationOptions(false);

    fetchCandidates("name", "", 1);
  };

  // Return to dashboard from Add Candidate screen
  const handleBackToDashboard = () => {
    setShowAddForm(false);
    setError("");
    setNewCandidate({
      name: "",
      age: "",
      gender: "",
      location: "",
      education: "",
    });
  };

  return (
    <div>
      <Navbar onLogout={onLogout} />

      {showAddForm ? (
        // ADD CANDIDATE PAGE
        <div className="dashboard-container">
          <div className="add-candidate-form">
            <h2>Add New Candidate</h2>

            {error && (
              <p className="error-message">{error}</p>
            )}

            <input
              type="text"
              placeholder="Candidate Name"
              value={newCandidate.name}
              onChange={(e) =>
                setNewCandidate({
                  ...newCandidate,
                  name: e.target.value,
                })
              }
            />

            <input
              type="number"
              placeholder="Age"
              min="0"
              max="70"
              value={newCandidate.age}
              onChange={(e) =>
                setNewCandidate({
                  ...newCandidate,
                  age: e.target.value,
                })
              }
            />

            <select
              value={newCandidate.gender}
              onChange={(e) =>
                setNewCandidate({
                  ...newCandidate,
                  gender: e.target.value,
                })
              }
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <input
              type="text"
              placeholder="Location"
              value={newCandidate.location}
              onChange={(e) =>
                setNewCandidate({
                  ...newCandidate,
                  location: e.target.value,
                })
              }
            />

            <input
              type="text"
              placeholder="Education"
              value={newCandidate.education}
              onChange={(e) =>
                setNewCandidate({
                  ...newCandidate,
                  education: e.target.value,
                })
              }
            />

            <button
              type="button"
              onClick={handleAddCandidate}
            >
              Save Candidate
            </button>

            <button
              type="button"
              onClick={handleBackToDashboard}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      ) : (
        // MAIN DASHBOARD PAGE
        <div className="dashboard-container">
          <div className="dashboard-header">
            <h1>Candidate Dashboard</h1>

            <div className="menu-container">
              <button
                className="menu-button"
                onClick={() => setShowMenu(!showMenu)}
              >
                ☰
              </button>

              {showMenu && (
                <div className="dropdown-menu">
                  <button
                    onClick={() => {
                      setShowAddForm(true);
                      setShowMenu(false);
                      setError("");
                    }}
                  >
                    Add Candidate
                  </button>

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      document
                        .getElementById("candidate-list")
                        ?.scrollIntoView({
                          behavior: "smooth",
                        });
                    }}
                  >
                    View Candidates
                  </button>
                </div>
              )}
            </div>
          </div>

          <p>Manage and search candidates in your organization.</p>

          <h2 id="candidate-list">Candidate List</h2>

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
                    setMinAgeValue("");
                    setMaxAgeValue("");
                    setShowEducationOptions(
                      selectedType === "education"
                    );
                  }}
                  aria-label="Select search filter"
                >
                  <option value="name">Name</option>
                  <option value="location">Location</option>
                  <option value="gender">Gender</option>
                  <option value="education">Education</option>
                  <option value="age">Age</option>
                  <option value="createdDate">Created Date</option>
                  <option value="lastLoginDate">Last Login Date</option>
                </select>

                <span className="dropdown-icon">▾</span>

                {searchType === "education" &&
                  showEducationOptions && (
                    <div className="education-dropdown-menu">
                      {["B.Tech", "M.Tech", "MBA", "MCA", "PhD"].map(
                        (education) => (
                          <label key={education}>
                            <input
                              type="checkbox"
                              checked={selectedEducations.includes(
                                education
                              )}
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
              ) : searchType === "age" ? (
                <div className="age-range-inputs">
                  <input
                    type="number"
                    placeholder="Minimum age"
                    min="0"
                    value={minAgeValue}
                    onChange={(event) =>
                      setMinAgeValue(event.target.value)
                    }
                  />

                  <input
                    type="number"
                    placeholder="Maximum age"
                    min="0"
                    value={maxAgeValue}
                    onChange={(event) =>
                      setMaxAgeValue(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        handleSearch();
                      }
                    }}
                  />
                </div>
              ) : searchType === "gender" ? (
                <select
                  value={searchValue}
                  onChange={(event) =>
                    setSearchValue(event.target.value)
                  }
                  aria-label="Select gender"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              ) : searchType === "createdDate" ? (
                <div className="date-range-inputs">
                  <input
                    type="date"
                    value={createdFrom}
                    onChange={(event) =>
                      setCreatedFrom(event.target.value)
                    }
                    aria-label="Created from date"
                  />

                  <input
                    type="date"
                    value={createdTo}
                    onChange={(event) =>
                      setCreatedTo(event.target.value)
                    }
                    aria-label="Created to date"
                  />
                </div>
              ) : searchType === "lastLoginDate" ? (
                <div className="date-range-inputs">
                  <input
                    type="date"
                    value={lastLoginFrom}
                    onChange={(event) =>
                      setLastLoginFrom(event.target.value)
                    }
                    aria-label="Last login from date"
                  />

                  <input
                    type="date"
                    value={lastLoginTo}
                    onChange={(event) =>
                      setLastLoginTo(event.target.value)
                    }
                    aria-label="Last login to date"
                  />
                </div>
              ) : (
                <input
                  type="text"
                  placeholder={`Search by ${searchType}...`}
                  value={searchValue}
                  onChange={(event) =>
                    setSearchValue(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      handleSearch();
                    }
                  }}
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

          {error && (
            <p className="error-message">{error}</p>
          )}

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

              <div className="pagination">
                <p>Total Candidates: {totalCount}</p>

                <div className="pagination-controls">
                  <button
                    onClick={() =>
                      handlePageChange(currentPage - 1)
                    }
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>

                  {/* First page and previous pages indicator */}
{currentPage > 4 && (
  <>
    <button onClick={() => handlePageChange(1)}>
      1
    </button>

    <span className="pagination-ellipsis">...</span>
  </>
)}

{/* Seven visible page numbers */}
{getVisiblePages().map((page) => (
  <button
    key={page}
    onClick={() => handlePageChange(page)}
    className={
      currentPage === page
        ? "active-page"
        : ""
    }
  >
    {page}
  </button>
))}

{/* Last page and next pages indicator */}
{currentPage < totalPages - 3 && (
  <>
    <span className="pagination-ellipsis">...</span>

    <button onClick={() => handlePageChange(totalPages)}>
      {totalPages}
    </button>
  </>
)}

                  <button
                    onClick={() =>
                      handlePageChange(currentPage + 1)
                    }
                    disabled={
                      currentPage === totalPages ||
                      totalPages === 0
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
