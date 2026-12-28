
const API_BASE_URL = "http://localhost:5181/api/auth";

// Login interfaces
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    email: string;
    role: string;
    tenantId: number;
  };
}

// Registration interface
export interface RegisterRequest {
  organizationName: string;
  email: string;
  password: string;
}

// Existing login function
export const loginUser = async (
  credentials: LoginRequest
): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw new Error("Invalid email or password.");
  }

  return await response.json();
};

// New registration function

export const registerUser = async (
  credentials: RegisterRequest
) => {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const responseText = await response.text();

  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    data = responseText;
  }

  if (!response.ok) {
    throw new Error(
      typeof data === "string"
        ? data
        : data.message || "Registration failed. Please try again."
    );
  }

  return data;
};