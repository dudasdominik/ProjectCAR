export interface CreateBuildLogRequest {
  title: string;
  content: string;
  imageUrl: string | null;
}

export type UpdateBuildLogRequest = CreateBuildLogRequest;

export interface BuildLogResponse {
  id: string;
  carProjectId: string;
  title: string;
  content: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}