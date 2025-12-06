export type UserRole = "student" | "admin";

export interface SafeUser {
  _id: string;
  name: string;
  email: string;
  universityName: string;
  studentId?: string;
  role: UserRole;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PendingApproval {
  requestId: string;
  requester: SafeUser;
  verifiedAt?: string;
}

export interface ReportViewerState {
  isOwner: boolean;
  verified: boolean;
  approved: boolean;
  canApprove: boolean;
  chatId?: string | null;
  pendingApprovals?: PendingApproval[];
}

export interface ItemFilters {
  status?: "open" | "matched" | "resolved";
  type?: "lost" | "found";
  category?: string;
  location?: string;
  mine?: boolean;
  search?: string;
}

export interface ItemRecord {
  _id: string;
  owner: SafeUser;
  title: string;
  description: string;
  category: string;
  status: "open" | "matched" | "resolved";
  type: "lost" | "found";
  location: string;
  date: string;
  images: string[];
  aiSummary?: string;
  aiTags?: string[];
  aiCategorySuggestion?: string;
  verified: boolean;
  matchedItem?: ItemRecord | string | null;
  verificationQuestion?: string | null;
  requiresVerification?: boolean;
  viewerState?: ReportViewerState;
  createdAt: string;
  updatedAt: string;
}

export interface MatchRecord {
  _id: string;
  lostItem: ItemRecord;
  foundItem: ItemRecord;
  confidence: number;
  reasoning: string;
  status: "pending" | "notified" | "resolved";
  createdAt: string;
  updatedAt: string;
}
