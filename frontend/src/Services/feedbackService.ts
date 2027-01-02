import { apiRequest } from "./api";

export interface FeedbackItem {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  relationshipToYuvaraj: string;
  comment: string;
  createdAt: string;
}

export async function submitFeedback(relationshipToYuvaraj: string, comment: string): Promise<void> {
  await apiRequest("/feedback", {
    method: "POST",
    body: JSON.stringify({ relationshipToYuvaraj, comment }),
  });
}

export async function getFeedback(): Promise<FeedbackItem[]> {
  const response = await apiRequest<FeedbackItem[]>("/feedback");
  return response.data;
}
