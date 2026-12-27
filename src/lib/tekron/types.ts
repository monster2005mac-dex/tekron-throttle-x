import { z } from "zod";

export const EVENT_SLUGS = [
  "robo-soccer",
  "line-follower",
  "drone-havoc",
  "throttle-x",
  "hardware-hack",
] as const;

export type EventSlug = (typeof EVENT_SLUGS)[number];

export const SITE_SLUGS = ["main", ...EVENT_SLUGS] as const;
export type SiteSlug = (typeof SITE_SLUGS)[number];

export const EVENT_LABELS: Record<EventSlug, string> = {
  "robo-soccer": "Robo Soccer",
  "line-follower": "Line Follower",
  "drone-havoc": "Drone Havoc",
  "throttle-x": "Throttle X",
  "hardware-hack": "Hardware Hackathon",
};

export const RFID_STATUSES = [
  "OK",
  "INSPECTION_PENDING",
  "ALREADY_IN",
  "WRONG_EVENT",
  "UNREGISTERED",
  "TAG_WRITTEN",
] as const;

export type RfidStatus = (typeof RFID_STATUSES)[number];

export const PinLoginSchema = z.object({
  pin: z.string().regex(/^\d{6}$/, "PIN must be exactly 6 digits"),
});

export const BranchPinCreateSchema = z.object({
  operator_name: z.string().trim().min(2).max(60),
  pin: z.string().regex(/^\d{6}$/, "PIN must be exactly 6 digits").optional(),
  assigned_device_id: z.string().trim().max(64).optional(),
});

export const ExcelImportRowSchema = z.object({
  team_name: z.string().trim().min(1).max(80),
  team_code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^TK3-[A-Z0-9]{4,8}$/)
    .optional(),
  leader_name: z.string().trim().min(1).max(80),
  leader_email: z.string().trim().toLowerCase().email(),
  leader_phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => /^\d{10,15}$/.test(v), "Phone must contain 10-15 digits"),
  college: z.string().trim().max(120).optional().default(""),
  event_slugs: z
    .array(z.enum(EVENT_SLUGS))
    .min(1, "At least one event slug is required"),
});

export type ExcelImportRow = z.infer<typeof ExcelImportRowSchema>;

export const RfidWriteSchema = z.object({
  team_id: z.string().uuid(),
  uid: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9A-F]{8,20}$/, "Invalid RFID UID hex"),
  device_id: z.string().trim().min(2).max(64),
  team_name: z.string().trim().min(1).max(60),
  leader_name: z.string().trim().min(1).max(60),
});

export const RfidScanSchema = z.object({
  device_id: z.string().trim().min(2).max(64),
  event_slug: z.enum(EVENT_SLUGS),
  scan_id: z.string().trim().min(4).max(120),
  uid: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9A-F]{8,20}$/, "Invalid RFID UID hex"),
  tag_payload: z
    .object({
      team_name: z.string().optional(),
      leader_name: z.string().optional(),
    })
    .optional(),
});

export const TelemetryPacketSchema = z.discriminatedUnion("event_slug", [
  z.object({
    device_id: z.string().trim().min(2).max(64),
    event_slug: z.literal("robo-soccer"),
    reading_id: z.string().trim().min(4).max(120),
    match_id: z.string().uuid().optional(),
    metric_type: z.enum(["goal_scored", "match_state"]),
    data: z.object({
      side: z.enum(["A", "B"]).optional(),
      delta: z.number().int().min(-1).max(5).optional(),
      clock_s: z.number().int().min(0).optional(),
      status: z.enum(["scheduled", "live", "finished", "paused"]).optional(),
    }),
  }),
  z.object({
    device_id: z.string().trim().min(2).max(64),
    event_slug: z.literal("line-follower"),
    reading_id: z.string().trim().min(4).max(120),
    metric_type: z.enum(["checkpoint_hit", "run_finish"]),
    data: z.object({
      team_code: z.string().trim().toUpperCase(),
      checkpoint: z.number().int().min(0).optional(),
      elapsed_ms: z.number().int().min(0),
      penalty_s: z.number().min(0).max(600).optional().default(0),
    }),
  }),
  z.object({
    device_id: z.string().trim().min(2).max(64),
    event_slug: z.literal("drone-havoc"),
    reading_id: z.string().trim().min(4).max(120),
    metric_type: z.enum(["gate_passed", "crash_flag", "run_finish"]),
    data: z.object({
      team_code: z.string().trim().toUpperCase(),
      gate_no: z.number().int().min(0).optional(),
      gates_cleared: z.number().int().min(0).optional(),
      elapsed_ms: z.number().int().min(0).optional(),
      penalty_s: z.number().min(0).max(600).optional().default(0),
    }),
  }),
  z.object({
    device_id: z.string().trim().min(2).max(64),
    event_slug: z.literal("throttle-x"),
    reading_id: z.string().trim().min(4).max(120),
    metric_type: z.enum(["lap_complete", "race_finish"]),
    data: z.object({
      team_code: z.string().trim().toUpperCase(),
      lap_no: z.number().int().min(1).optional(),
      lap_time_ms: z.number().int().min(0).optional(),
      total_ms: z.number().int().min(0).optional(),
    }),
  }),
  z.object({
    device_id: z.string().trim().min(2).max(64),
    event_slug: z.literal("hardware-hack"),
    reading_id: z.string().trim().min(4).max(120),
    metric_type: z.enum(["judge_score", "demo_telemetry"]),
    data: z.object({
      team_code: z.string().trim().toUpperCase(),
      criteria_scores: z.record(z.string(), z.number().min(0).max(100)).optional(),
      total_score: z.number().min(0).max(100).optional(),
    }),
  }),
]);

export type TelemetryPacket = z.infer<typeof TelemetryPacketSchema>;

export const DeviceLocationSchema = z.object({
  device_id: z.string().trim().min(2).max(64),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  location_label: z.string().trim().max(120).optional(),
});

export interface PublicLeaderboardRow {
  enrollment_id: string;
  event_slug: EventSlug;
  team_code: string;
  team_name: string;
  checked_in: boolean;
  inspection: "pending" | "passed" | "failed";
  score: number;
  points: number;
  wins: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  goal_diff: number;
  gates_cleared: number;
  best_time_ms: number | null;
  penalty_s: number;
  net_time_ms: number | null;
  best_lap_ms: number | null;
  total_time_ms: number | null;
  metrics: Record<string, unknown>;
  updated_at: string;
}

export interface TagFeederTeamRow {
  team_id: string;
  team_code: string;
  team_name: string;
  leader_name: string;
  event_slugs: EventSlug[];
  tag_uid: string | null;
  written_at: string | null;
  fed_by_operator: string | null;
  write_locked: boolean;
}

export function ntag213PayloadBytes(teamName: string, leaderName: string): number {
  const payload = JSON.stringify({ t: teamName.trim(), l: leaderName.trim() });
  return new TextEncoder().encode(payload).length;
}
