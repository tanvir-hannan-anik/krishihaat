import type { MoynaPose } from "@/components/shared/Moyna";

/** A batch Moyna recommends. Taken from the database by the server, never from the model's text. */
export type MoynaBatch = {
  _id: string;
  title: string;
  cropName: string;
  category: string;
  district: string;
  harvestDate: string;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  farmName: string;
  image: string;
};

/** POST /ai/assistant → data */
export type AssistantReply = {
  reply: string;
  batches: MoynaBatch[];
  model: string;
  availableBatches: number;
  generatedAt: string;
};

export type MoynaErrorKind = "limit" | "unavailable" | "session" | "forbidden" | "network" | "other";

export type ChatMessage = {
  id: string;
  role: "user" | "model";
  text: string;
  at: number;
  batches?: MoynaBatch[];
  /** A model turn that is an error notice, not an answer (never sent back as history). */
  error?: { kind: MoynaErrorKind; title: string; detail: string };
};

export type Conversation = {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
};

export type { MoynaPose };
