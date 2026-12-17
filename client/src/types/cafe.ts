import { ApiResponse } from "./api";

export type CafeApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type CafeOperatingStatus = 'open' | 'closed' | 'maintenance';
export type SaveStatus = |"pending"|"saving"|"success"|"error"|"skipped";
// Cafe images
export interface CafeImage {
  id: string;
  image_url: string;
  is_primary: boolean;
  display_order: number;
}

export interface CafeImageDraft {
  image_url: string;
  is_primary: boolean;
  display_order: number;
}

// Cafe tags
export interface CafeTag {
  id: string;
  slug:string;
  name: string;
  icon: string;
}
//tao tag moi => 
export type CreateCafeTagPayload = Omit<CafeTag, "id" | "slug"> & {
  slug?: string;
};
// cap nhat mot tag 
export type UpdateCafeTagPayload = Partial<CreateCafeTagPayload>;
//response sau khi gan tag vao quan cafe
export type AssignCafeTagsResponse = ApiResponse<CafeTag[]>

// gắn tag vào quán cafe (thay thế toàn bộ tag hiện có của quán)
export interface AssignCafeTagsPayload {
  tagIds: string[];
}
export type GetCafeTagsResponse = ApiResponse<CafeTag[]>;
export type CafeTagResponse = ApiResponse<CafeTag>;
// Cafe menu items
export interface CafeMenuItem {
  id: string;
  category: string;
  item_name: string;
  price: number;
  image_url?: string | null;
  is_available: boolean;
}

// Cafe list
export interface Cafe {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description?: string | null;
  address: string;
  district: string;
  latitude: string;
  longitude: string;
  phone?: string | null;
  website?: string | null;
  open_time?: string | null;
  close_time?: string | null;
  price_min?: number | null;
  price_max?: number | null;
  wifi?: string | null;
  has_parking: boolean;
  avg_rating: string;
  review_count: number;
  view_count: number;
  approval_status: CafeApprovalStatus;
  reject_reason?: string | null;
  created_at: string;
  updated_at: string;
  operating_status: CafeOperatingStatus;
  owner_name: string;
  owner_email: string;
}

// Cafe detail
export interface CafeDetail extends Cafe {
  owner_name: string;
  owner_email: string;
  owner_phone: string;

  images: CafeImage[];
  tags: CafeTag[];
  menu_items: CafeMenuItem[];
}

// API response
export interface CafeDetailResponse {
  success: boolean;
  message: string;
  data: CafeDetail;
}

export interface CreateCafePayload {
  owner_id: string;
  name: string;
  description?: string | null;
  address: string;
  district: string;
  latitude: string;
  longitude: string;
  phone?: string | null;
  website?: string | null;
  open_time?: string | null;
  close_time?: string | null;
  price_min: number;
  price_max: number;
  wifi?: string | null;
  has_parking: boolean;
}

export interface CreatedCafe {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  approval_status: CafeApprovalStatus;
  operating_status: CafeOperatingStatus;
}

export interface CreateCafeResponse{
  success: boolean;
  message: string;
  data: CreatedCafe;
}

export interface CreateCafeMenuItem {
  category: string;
  item_name: string;
  price: number;
  image_url?: string | null;
  is_available: boolean;
}
export interface CreateCafeMenuItemsPayload {
  items: CreateCafeMenuItem[];
}
export interface UploadCafeImagesResponse {
  success: boolean;
  message: string;
  data: CafeImageDraft[];
  // data: CafeImage[];
}

export interface CafeMenuItemDraft {
  category: string;
  item_name: string;
  price: number;
  image_url?: string | null;
  is_available: boolean;
}
export interface CafeCompleteDraft {
  tagIds : string[];
  menuItems: CafeMenuItemDraft[];
  images: File[];
  primaryIndex: number;
}

export interface CafeCompleteSaveState {
  tag: SaveStatus;
  menuItems: SaveStatus;
  images: SaveStatus;
}