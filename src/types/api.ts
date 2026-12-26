// Shapes returned by the FarmerBD backend. Everyone shares this file.

export type Role = "FARMER" | "BUYER" | "TRANSPORTER" | "ADMIN";

/** Extra information sent with list endpoints. */
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** One invalid form field, sent with "Validation failed". */
export interface FieldError {
  field: string;
  errors: string[];
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: Role;
  status: "ACTIVE" | "SUSPENDED";
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}