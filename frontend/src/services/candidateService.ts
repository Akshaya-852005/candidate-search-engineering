
const API_BASE_URL = "http://localhost:5181/api/candidates";

export interface Candidate {
  id: number;
  name: string;
  age: number;
  gender: string;
  location: string;
  education: string;
  createdAt: string;
  lastLoginAt: string;
  tenantId: number;
  userId: number | null;
}

export interface CandidateSearchParams {
  name?: string;
  minAge?: number;
  maxAge?: number;
  gender?: string;
  location?: string;
  education?: string;
  educations?: string[];
  createdFrom?: string;
  createdTo?: string;
  lastLoginFrom?: string;
  lastLoginTo?: string;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: string;
}

export interface CandidateSearchResponse {
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  candidates: Candidate[];
}

// Search candidates
export const searchCandidates = async (
  params: CandidateSearchParams = {}
): Promise<CandidateSearchResponse> => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        queryParams.append(key, item);
      });
    } else if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      queryParams.append(key, String(value));
    }
  });

  const response = await fetch(
    `${API_BASE_URL}/search?${queryParams.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Unable to fetch candidates.");
  }

  return await response.json();
};

// Create candidate
export const createCandidate = async (
  candidate: Omit<
    Candidate,
    "id" | "createdAt" | "lastLoginAt" | "tenantId" | "userId"
  >
): Promise<Candidate> => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(candidate),
  });

  if (!response.ok) {
    throw new Error("Unable to add candidate.");
  }

  return await response.json();
};
