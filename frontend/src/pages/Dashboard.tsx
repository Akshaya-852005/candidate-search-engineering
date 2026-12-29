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

const [minAgeValue, setMinAgeValue] = useState("");
const [maxAgeValue, setMaxAgeValue] = useState("");
const [createdFrom, setCreatedFrom] = useState("");
const [createdTo, setCreatedTo] = useState("");
const [lastLoginFrom, setLastLoginFrom] = useState("");
const [lastLoginTo, setLastLoginTo] = useState("");
  const [selectedEducations, setSelectedEducations] = useState<string[]>([]);
const [showEducationOptions, setShowEducationOptions] = useState(false);
const [currentPage, setCurrentPage] = useState(1);
const pageSize = 10;
const [totalCount, setTotalCount] = useState(0);
const [totalPages, setTotalPages] = useState(0);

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
        
        createdFrom: type === "createdDate" ? createdFrom || undefined : undefined,

        createdTo: type === "createdDate" ? createdTo || undefined : undefined,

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

  const handlePageChange = (page: number) => {
  if (page < 1 || page > totalPages) {
    return;
  }

  setCurrentPage(page);
  fetchCandidates(searchType, searchValue, page);
};

  useEffect(() => {
    fetchCandidates("name", "");
  }, []);

  const handleSearch = () => {
    if (searchType === "age") {
  const minAge = minAgeValue === "" ? undefined : Number(minAgeValue);
  const maxAge = maxAgeValue === "" ? undefined : Number(maxAgeValue);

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
          setMinAgeValue("");
          setMaxAgeValue("");
          setShowEducationOptions(selectedType === "education");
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
) : searchType === "age" ? (
  <div className="age-range-inputs">
    <input
      type="number"
      placeholder="Minimum age"
      min="0"
      value={minAgeValue}
      onChange={(event) => setMinAgeValue(event.target.value)}
    />

    <input
      type="number"
      placeholder="Maximum age"
      min="0"
      value={maxAgeValue}
      onChange={(event) => setMaxAgeValue(event.target.value)}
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
    onChange={(event) => setSearchValue(event.target.value)}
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
      onChange={(event) => setCreatedFrom(event.target.value)}
      aria-label="Created from date"
    />

    <input
      type="date"
      value={createdTo}
      onChange={(event) => setCreatedTo(event.target.value)}
      aria-label="Created to date"
    />
  </div>
) : searchType === "lastLoginDate" ? (
  <div className="date-range-inputs">
    <input
      type="date"
      value={lastLoginFrom}
      onChange={(event) => setLastLoginFrom(event.target.value)}
      aria-label="Last login from date"
    />

    <input
      type="date"
      value={lastLoginTo}
      onChange={(event) => setLastLoginTo(event.target.value)}
      aria-label="Last login to date"
    />
  </div>
) : (
  <input
    type="text"
    placeholder={`Search by ${searchType}...`}
    value={searchValue}
    onChange={(event) => setSearchValue(event.target.value)}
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
            <div className="pagination">

  <p>
    Total Candidates: {totalCount}
  </p>

  <div className="pagination-controls">

    <button
      onClick={() => handlePageChange(currentPage - 1)}
      disabled={currentPage === 1}
    >
      Previous
    </button>

    {Array.from(
      { length: totalPages },
      (_, index) => index + 1
    ).map((page) => (
      <button
        key={page}
        onClick={() => handlePageChange(page)}
        className={currentPage === page ? "active-page" : ""}
      >
        {page}
      </button>
    ))}

    <button
      onClick={() => handlePageChange(currentPage + 1)}
      disabled={currentPage === totalPages || totalPages === 0}
    >
      Next
    </button>

  </div>
</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;