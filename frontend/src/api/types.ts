export type Role = "cliente" | "trabajador" | "admin";

export interface User {
  id: string;
  email: string;
  telefono: string | null;
  rol: Role;
  estado: "activo" | "suspendido" | "baja";
  first_name: string;
  last_name: string;
  date_joined?: string;
  onboarding_completed_at?: string | null;
  profile_completion_percent?: number;
  profile_pending_items?: string[];
}

export interface Verification {
  id: string;
  worker: string;
  worker_email: string;
  worker_name?: string;
  document_type: string;
  status: string;
  capture_mode?: string;
  liveness_passed?: boolean | null;
  extracted_name?: string | null;
  extracted_curp?: string | null;
  extracted_clave_elector?: string | null;
  extracted_cic?: string | null;
  extracted_vigencia?: string;
  ocr_confidence?: number | null;
  qr_read?: boolean;
  face_match_score?: number | null;
  verified_at: string | null;
  rejection_reason: string;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
}

export type RequestStatus = "pending" | "active" | "assigned" | "cancelled";

export interface ServiceRequest {
  id: string;
  client: string;
  client_email: string;
  category: string;
  description: string;
  address: string;
  postal_code: string;
  budget: string | null;
  status: RequestStatus;
  created_at: string;
}

export type BidStatus = "pending" | "accepted" | "rejected" | "withdrawn";

export interface Bid {
  id: string;
  request: string;
  worker: string;
  worker_email: string;
  price: string;
  offer_description: string;
  status: BidStatus;
  created_at: string;
}

export type ServiceStatus = "assigned" | "completed" | "cancelled";

export interface Service {
  id: string;
  request: string;
  worker: string;
  worker_email: string;
  client_email: string;
  status: ServiceStatus;
  assigned_at: string;
  completed_at: string | null;
  cancelled_at: string | null;
}

export interface Rating {
  id: string;
  service: string;
  rater: string;
  rated_user: string;
  score: number;
  comment: string;
  created_at: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface TokenPair {
  access: string;
  refresh: string;
}
