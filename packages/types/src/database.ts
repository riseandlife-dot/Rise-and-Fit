/**
 * Hand-written mirror of the Supabase-generated `Database` type.
 *
 * This exists because Phase 1 was built without a live Supabase project
 * (no Docker available to run `supabase start` locally). Once real
 * credentials exist, regenerate the authoritative version with:
 *
 *   supabase gen types typescript --local > packages/types/src/database.generated.ts
 *
 * and re-point `Database` below at that file. Keep this file's shape in
 * sync with supabase/migrations/*.sql in the meantime.
 *
 * Every table below carries `Relationships: []` even though we never use
 * it (no FK-hint joins in packages/data — see views.ts) because
 * @supabase/postgrest-js's `GenericTable` requires that field structurally;
 * omitting it silently collapses Insert/Update to `never` on every table,
 * not just the ones we intend to lock down.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProfileRole = "student" | "professional" | "admin";
export type LinkStatus = "pending" | "active" | "declined" | "ended";
export type LinkInitiatedBy = "student" | "professional";
export type WorkoutPlanStatus = "draft" | "active" | "archived";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: ProfileRole;
          full_name: string;
          email: string;
          phone: string | null;
          avatar_url: string | null;
          birth_date: string | null;
          gender: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never; // created only by the handle_new_user trigger
        Update: Partial<
          Pick<
            Database["public"]["Tables"]["profiles"]["Row"],
            "full_name" | "phone" | "avatar_url" | "birth_date" | "gender"
          >
        >;
        Relationships: [];
      };
      professional_types: {
        Row: {
          id: number;
          code: string;
          label: string;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      student_profiles: {
        Row: {
          profile_id: string;
          height_cm: number | null;
          starting_weight_kg: number | null;
          primary_goal: string | null;
          goal_notes: string | null;
          activity_level: string | null;
          medical_restrictions: string | null;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: never; // stub row created by the handle_new_user trigger
        Update: Partial<
          Pick<
            Database["public"]["Tables"]["student_profiles"]["Row"],
            | "height_cm"
            | "starting_weight_kg"
            | "primary_goal"
            | "goal_notes"
            | "activity_level"
            | "medical_restrictions"
            | "onboarding_completed"
          >
        >;
        Relationships: [];
      };
      professional_profiles: {
        Row: {
          profile_id: string;
          professional_type_id: number;
          bio: string | null;
          certifications: string | null;
          registration_number: string | null;
          invite_code: string;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: never; // stub row created by the handle_new_user trigger
        Update: Partial<
          Pick<
            Database["public"]["Tables"]["professional_profiles"]["Row"],
            "bio" | "certifications" | "registration_number" | "onboarding_completed"
          >
        >;
        Relationships: [];
      };
      student_professional_links: {
        Row: {
          id: string;
          student_id: string;
          professional_id: string;
          status: LinkStatus;
          initiated_by: LinkInitiatedBy;
          requested_at: string;
          responded_at: string | null;
          ended_at: string | null;
          ended_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: never; // created only via request_student_link / redeem_invite_code RPCs
        Update: {
          status: Extract<LinkStatus, "active" | "declined" | "ended">;
        };
        Relationships: [];
      };
      body_measurements: {
        Row: {
          id: string;
          student_id: string;
          recorded_by: string;
          measured_at: string;
          weight_kg: number | null;
          body_fat_pct: number | null;
          waist_cm: number | null;
          hip_cm: number | null;
          chest_cm: number | null;
          arm_cm: number | null;
          thigh_cm: number | null;
          calf_cm: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Pick<Database["public"]["Tables"]["body_measurements"]["Row"], "student_id"> &
          Partial<
            Pick<
              Database["public"]["Tables"]["body_measurements"]["Row"],
              | "measured_at"
              | "weight_kg"
              | "body_fat_pct"
              | "waist_cm"
              | "hip_cm"
              | "chest_cm"
              | "arm_cm"
              | "thigh_cm"
              | "calf_cm"
              | "notes"
            >
          >;
        Update: Partial<Database["public"]["Tables"]["body_measurements"]["Insert"]>;
        Relationships: [];
      };
      exercise_catalog: {
        Row: {
          id: string;
          name: string;
          muscle_group: string | null;
          equipment: string | null;
          video_url: string | null;
          description: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Pick<Database["public"]["Tables"]["exercise_catalog"]["Row"], "name"> &
          Partial<
            Pick<
              Database["public"]["Tables"]["exercise_catalog"]["Row"],
              "muscle_group" | "equipment" | "video_url" | "description"
            >
          >;
        Update: Partial<Database["public"]["Tables"]["exercise_catalog"]["Insert"]>;
        Relationships: [];
      };
      workout_plans: {
        Row: {
          id: string;
          student_id: string;
          professional_id: string;
          title: string;
          description: string | null;
          status: WorkoutPlanStatus;
          start_date: string | null;
          end_date: string | null;
          duplicated_from: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Pick<Database["public"]["Tables"]["workout_plans"]["Row"], "student_id" | "title"> &
          Partial<
            Pick<
              Database["public"]["Tables"]["workout_plans"]["Row"],
              "description" | "status" | "start_date" | "end_date" | "duplicated_from"
            >
          >;
        Update: Partial<
          Pick<
            Database["public"]["Tables"]["workout_plans"]["Row"],
            "title" | "description" | "status" | "start_date" | "end_date"
          >
        >;
        Relationships: [];
      };
      workout_plan_days: {
        Row: {
          id: string;
          workout_plan_id: string;
          order_index: number;
          label: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Pick<
          Database["public"]["Tables"]["workout_plan_days"]["Row"],
          "workout_plan_id" | "order_index" | "label"
        > &
          Partial<Pick<Database["public"]["Tables"]["workout_plan_days"]["Row"], "notes">>;
        Update: Partial<
          Pick<Database["public"]["Tables"]["workout_plan_days"]["Row"], "order_index" | "label" | "notes">
        >;
        Relationships: [];
      };
      workout_plan_exercises: {
        Row: {
          id: string;
          workout_plan_day_id: string;
          exercise_id: string;
          order_index: number;
          prescribed_sets: number | null;
          prescribed_reps: string | null;
          prescribed_load_kg: number | null;
          prescribed_rest_seconds: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Pick<
          Database["public"]["Tables"]["workout_plan_exercises"]["Row"],
          "workout_plan_day_id" | "exercise_id" | "order_index"
        > &
          Partial<
            Pick<
              Database["public"]["Tables"]["workout_plan_exercises"]["Row"],
              "prescribed_sets" | "prescribed_reps" | "prescribed_load_kg" | "prescribed_rest_seconds" | "notes"
            >
          >;
        Update: Partial<Database["public"]["Tables"]["workout_plan_exercises"]["Insert"]>;
        Relationships: [];
      };
      workout_sessions: {
        Row: {
          id: string;
          workout_plan_id: string;
          workout_plan_day_id: string | null;
          student_id: string;
          performed_at: string;
          overall_notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Pick<Database["public"]["Tables"]["workout_sessions"]["Row"], "workout_plan_id"> &
          Partial<
            Pick<
              Database["public"]["Tables"]["workout_sessions"]["Row"],
              "workout_plan_day_id" | "performed_at" | "overall_notes"
            >
          >;
        Update: Partial<Pick<Database["public"]["Tables"]["workout_sessions"]["Row"], "overall_notes">>;
        Relationships: [];
      };
      workout_exercise_logs: {
        Row: {
          id: string;
          workout_session_id: string;
          workout_plan_exercise_id: string | null;
          exercise_id: string;
          set_number: number;
          reps_completed: number | null;
          load_kg: number | null;
          pain_level: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Pick<
          Database["public"]["Tables"]["workout_exercise_logs"]["Row"],
          "workout_session_id" | "exercise_id"
        > &
          Partial<
            Pick<
              Database["public"]["Tables"]["workout_exercise_logs"]["Row"],
              | "workout_plan_exercise_id"
              | "set_number"
              | "reps_completed"
              | "load_kg"
              | "pain_level"
              | "notes"
            >
          >;
        Update: Partial<Database["public"]["Tables"]["workout_exercise_logs"]["Insert"]>;
        Relationships: [];
      };
      strava_connections: {
        Row: {
          id: string;
          student_id: string;
          strava_athlete_id: number;
          access_token: string;
          refresh_token: string;
          expires_at: string;
          scope: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Pick<
          Database["public"]["Tables"]["strava_connections"]["Row"],
          "student_id" | "strava_athlete_id" | "access_token" | "refresh_token" | "expires_at"
        > &
          Partial<Pick<Database["public"]["Tables"]["strava_connections"]["Row"], "scope">>;
        Update: Partial<
          Pick<
            Database["public"]["Tables"]["strava_connections"]["Row"],
            "access_token" | "refresh_token" | "expires_at" | "scope"
          >
        >;
        Relationships: [];
      };
      strava_activities: {
        Row: {
          id: string;
          student_id: string;
          strava_activity_id: number;
          type: string;
          name: string | null;
          distance_m: number | null;
          moving_time_seconds: number | null;
          average_heartrate: number | null;
          calories: number | null;
          started_at: string | null;
          created_at: string;
        };
        Insert: Pick<
          Database["public"]["Tables"]["strava_activities"]["Row"],
          "student_id" | "strava_activity_id" | "type"
        > &
          Partial<
            Pick<
              Database["public"]["Tables"]["strava_activities"]["Row"],
              "name" | "distance_m" | "moving_time_seconds" | "average_heartrate" | "calories" | "started_at"
            >
          >;
        Update: Partial<Database["public"]["Tables"]["strava_activities"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      request_student_link: {
        Args: { p_student_email: string };
        Returns: Database["public"]["Tables"]["student_professional_links"]["Row"];
      };
      redeem_invite_code: {
        Args: { p_code: string };
        Returns: Database["public"]["Tables"]["student_professional_links"]["Row"];
      };
      regenerate_invite_code: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
