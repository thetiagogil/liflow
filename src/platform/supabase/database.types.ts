export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      accounts: {
        Row: {
          created_at: string;
          id: string;
          is_archived: boolean;
          kind: string;
          name: string;
          owner_id: string;
          starting_cents: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          is_archived?: boolean;
          kind: string;
          name: string;
          owner_id?: string;
          starting_cents?: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_archived?: boolean;
          kind?: string;
          name?: string;
          owner_id?: string;
          starting_cents?: number;
        };
        Relationships: [];
      };
      appointments: {
        Row: {
          created_at: string;
          day: string;
          id: string;
          name: string;
          note: string;
          owner_id: string;
          place: string;
          starts_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day: string;
          id?: string;
          name: string;
          note?: string;
          owner_id?: string;
          place?: string;
          starts_at?: string | null;
        };
        Update: {
          created_at?: string;
          day?: string;
          id?: string;
          name?: string;
          note?: string;
          owner_id?: string;
          place?: string;
          starts_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "appointments_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      assistant_keys: {
        Row: {
          agreed_at: string;
          key_hash: string;
          may: string[];
          owner_id: string;
          text_version: number;
        };
        ComputedFields: never;
        Insert: {
          agreed_at?: string;
          key_hash: string;
          may?: string[];
          owner_id?: string;
          text_version: number;
        };
        Update: {
          agreed_at?: string;
          key_hash?: string;
          may?: string[];
          owner_id?: string;
          text_version?: number;
        };
        Relationships: [
          {
            foreignKeyName: "assistant_keys_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: true;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      balance_checks: {
        Row: {
          account_id: string;
          checked_on: string;
          created_at: string;
          id: string;
          owner_id: string;
          real_cents: number;
          untracked_cents: number;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          checked_on: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          real_cents: number;
          untracked_cents?: number;
        };
        Update: {
          account_id?: string;
          checked_on?: string;
          created_at?: string;
          id?: string;
          owner_id?: string;
          real_cents?: number;
          untracked_cents?: number;
        };
        Relationships: [
          {
            foreignKeyName: "balance_checks_owner_id_account_id_fkey";
            columns: ["owner_id", "account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      budgets: {
        Row: {
          category_id: string;
          cents: number;
          created_at: string;
          kind: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          category_id: string;
          cents: number;
          created_at?: string;
          kind?: string;
          owner_id?: string;
        };
        Update: {
          category_id?: string;
          cents?: number;
          created_at?: string;
          kind?: string;
          owner_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "budgets_owner_id_kind_category_id_fkey";
            columns: ["owner_id", "kind", "category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["owner_id", "kind", "id"];
          },
        ];
      };
      categories: {
        Row: {
          created_at: string;
          id: string;
          is_hidden: boolean;
          kind: string;
          name: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          is_hidden?: boolean;
          kind: string;
          name: string;
          owner_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_hidden?: boolean;
          kind?: string;
          name?: string;
          owner_id?: string;
        };
        Relationships: [];
      };
      entries: {
        Row: {
          account_id: string | null;
          category_id: string | null;
          cents: number;
          created_at: string;
          happened_on: string;
          id: string;
          kind: string;
          note: string;
          others_cents: number;
          owner_id: string;
          person_id: string | null;
          to_account_id: string | null;
          trip_id: string | null;
          trip_kind: string;
        };
        ComputedFields: never;
        Insert: {
          account_id?: string | null;
          category_id?: string | null;
          cents: number;
          created_at?: string;
          happened_on: string;
          id?: string;
          kind: string;
          note?: string;
          others_cents?: number;
          owner_id?: string;
          person_id?: string | null;
          to_account_id?: string | null;
          trip_id?: string | null;
          trip_kind?: string;
        };
        Update: {
          account_id?: string | null;
          category_id?: string | null;
          cents?: number;
          created_at?: string;
          happened_on?: string;
          id?: string;
          kind?: string;
          note?: string;
          others_cents?: number;
          owner_id?: string;
          person_id?: string | null;
          to_account_id?: string | null;
          trip_id?: string | null;
          trip_kind?: string;
        };
        Relationships: [
          {
            foreignKeyName: "entries_account_fkey";
            columns: ["owner_id", "account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "entries_owner_id_kind_category_id_fkey";
            columns: ["owner_id", "kind", "category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["owner_id", "kind", "id"];
          },
          {
            foreignKeyName: "entries_person_fkey";
            columns: ["owner_id", "person_id"];
            isOneToOne: false;
            referencedRelation: "people";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "entries_to_account_fkey";
            columns: ["owner_id", "to_account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "entries_trip_fkey";
            columns: ["owner_id", "trip_id", "trip_kind"];
            isOneToOne: false;
            referencedRelation: "lists";
            referencedColumns: ["owner_id", "id", "kind"];
          },
        ];
      };
      goal_moves: {
        Row: {
          cents: number;
          created_at: string;
          goal_id: string;
          id: string;
          moved_on: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          cents: number;
          created_at?: string;
          goal_id: string;
          id?: string;
          moved_on: string;
          owner_id?: string;
        };
        Update: {
          cents?: number;
          created_at?: string;
          goal_id?: string;
          id?: string;
          moved_on?: string;
          owner_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "goal_moves_owner_id_goal_id_fkey";
            columns: ["owner_id", "goal_id"];
            isOneToOne: false;
            referencedRelation: "goals";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      goals: {
        Row: {
          created_at: string;
          id: string;
          kind: string;
          module: string | null;
          name: string;
          owner_id: string;
          target_cents: number;
          target_on: string;
          unit: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          kind?: string;
          module?: string | null;
          name: string;
          owner_id?: string;
          target_cents: number;
          target_on: string;
          unit?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          kind?: string;
          module?: string | null;
          name?: string;
          owner_id?: string;
          target_cents?: number;
          target_on?: string;
          unit?: string;
        };
        Relationships: [];
      };
      habit_ticks: {
        Row: {
          day: string;
          habit_id: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          habit_id: string;
          owner_id?: string;
        };
        Update: {
          day?: string;
          habit_id?: string;
          owner_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "habit_ticks_owner_id_habit_id_fkey";
            columns: ["owner_id", "habit_id"];
            isOneToOne: false;
            referencedRelation: "habits";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      habits: {
        Row: {
          created_at: string;
          id: string;
          module: string | null;
          name: string;
          owner_id: string;
          times: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          module?: string | null;
          name: string;
          owner_id?: string;
          times: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          module?: string | null;
          name?: string;
          owner_id?: string;
          times?: number;
        };
        Relationships: [];
      };
      health_agreements: {
        Row: {
          agreed_at: string;
          ask_on: string[];
          owner_id: string;
          text_version: number;
          tracks: string[];
        };
        ComputedFields: never;
        Insert: {
          agreed_at?: string;
          ask_on?: string[];
          owner_id?: string;
          text_version: number;
          tracks: string[];
        };
        Update: {
          agreed_at?: string;
          ask_on?: string[];
          owner_id?: string;
          text_version?: number;
          tracks?: string[];
        };
        Relationships: [];
      };
      list_items: {
        Row: {
          created_at: string;
          entry_id: string | null;
          entry_kind: string;
          id: string;
          is_done: boolean;
          list_id: string;
          name: string;
          owner_id: string;
          person_id: string | null;
          planned_cents: number | null;
          real_cents: number | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          entry_id?: string | null;
          entry_kind?: string;
          id?: string;
          is_done?: boolean;
          list_id: string;
          name: string;
          owner_id?: string;
          person_id?: string | null;
          planned_cents?: number | null;
          real_cents?: number | null;
        };
        Update: {
          created_at?: string;
          entry_id?: string | null;
          entry_kind?: string;
          id?: string;
          is_done?: boolean;
          list_id?: string;
          name?: string;
          owner_id?: string;
          person_id?: string | null;
          planned_cents?: number | null;
          real_cents?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "list_items_entry_fkey";
            columns: ["owner_id", "entry_id", "entry_kind"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["owner_id", "id", "kind"];
          },
          {
            foreignKeyName: "list_items_owner_id_list_id_fkey";
            columns: ["owner_id", "list_id"];
            isOneToOne: false;
            referencedRelation: "lists";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "list_items_person_fkey";
            columns: ["owner_id", "person_id"];
            isOneToOne: false;
            referencedRelation: "people";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      lists: {
        Row: {
          budget_cents: number | null;
          created_at: string;
          ends_on: string | null;
          happens_on: string | null;
          id: string;
          kind: string;
          name: string;
          owner_id: string;
          year: number | null;
        };
        ComputedFields: never;
        Insert: {
          budget_cents?: number | null;
          created_at?: string;
          ends_on?: string | null;
          happens_on?: string | null;
          id?: string;
          kind: string;
          name?: string;
          owner_id?: string;
          year?: number | null;
        };
        Update: {
          budget_cents?: number | null;
          created_at?: string;
          ends_on?: string | null;
          happens_on?: string | null;
          id?: string;
          kind?: string;
          name?: string;
          owner_id?: string;
          year?: number | null;
        };
        Relationships: [];
      };
      meals: {
        Row: {
          day: string;
          eaten: string;
          meal: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          eaten: string;
          meal: string;
          owner_id?: string;
        };
        Update: {
          day?: string;
          eaten?: string;
          meal?: string;
          owner_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meals_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      medicines: {
        Row: {
          created_at: string;
          day: string;
          id: string;
          name: string;
          note: string;
          owner_id: string;
          taken_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day: string;
          id?: string;
          name: string;
          note?: string;
          owner_id?: string;
          taken_at: string;
        };
        Update: {
          created_at?: string;
          day?: string;
          id?: string;
          name?: string;
          note?: string;
          owner_id?: string;
          taken_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "medicines_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      nights: {
        Row: {
          bed_at: string | null;
          day: string;
          owner_id: string;
          rested: number | null;
          woke_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          bed_at?: string | null;
          day: string;
          owner_id?: string;
          rested?: number | null;
          woke_at?: string | null;
        };
        Update: {
          bed_at?: string | null;
          day?: string;
          owner_id?: string;
          rested?: number | null;
          woke_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "nights_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      pains: {
        Row: {
          created_at: string;
          day: string;
          id: string;
          name: string;
          note: string;
          owner_id: string;
          score: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day: string;
          id?: string;
          name: string;
          note?: string;
          owner_id?: string;
          score: number;
        };
        Update: {
          created_at?: string;
          day?: string;
          id?: string;
          name?: string;
          note?: string;
          owner_id?: string;
          score?: number;
        };
        Relationships: [
          {
            foreignKeyName: "pains_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      people: {
        Row: {
          created_at: string;
          id: string;
          is_hidden: boolean;
          name: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          is_hidden?: boolean;
          name: string;
          owner_id?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_hidden?: boolean;
          name?: string;
          owner_id?: string;
        };
        Relationships: [];
      };
      plan_items: {
        Row: {
          created_at: string;
          days: string[];
          ends_on: string | null;
          id: string;
          minutes: number | null;
          owner_id: string;
          starts_on: string;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          days: string[];
          ends_on?: string | null;
          id?: string;
          minutes?: number | null;
          owner_id?: string;
          starts_on: string;
          title: string;
        };
        Update: {
          created_at?: string;
          days?: string[];
          ends_on?: string | null;
          id?: string;
          minutes?: number | null;
          owner_id?: string;
          starts_on?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "plan_items_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      plan_ticks: {
        Row: {
          day: string;
          item_id: string;
          owner_id: string;
          ticked_at: string;
          workout_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          item_id: string;
          owner_id?: string;
          ticked_at?: string;
          workout_id?: string | null;
        };
        Update: {
          day?: string;
          item_id?: string;
          owner_id?: string;
          ticked_at?: string;
          workout_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "plan_ticks_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
          {
            foreignKeyName: "plan_ticks_owner_id_item_id_fkey";
            columns: ["owner_id", "item_id"];
            isOneToOne: false;
            referencedRelation: "plan_items";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "plan_ticks_workout_id_fkey";
            columns: ["workout_id"];
            isOneToOne: false;
            referencedRelation: "workouts";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          id: string;
          language: string;
          modules: string[];
          name: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id: string;
          language?: string;
          modules?: string[];
          name?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          language?: string;
          modules?: string[];
          name?: string;
        };
        Relationships: [];
      };
      quiet_days: {
        Row: {
          day: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          owner_id?: string;
        };
        Update: {
          day?: string;
          owner_id?: string;
        };
        Relationships: [];
      };
      repeats: {
        Row: {
          account_id: string;
          category_id: string | null;
          cents: number;
          created_at: string;
          every: string;
          id: string;
          is_subscription: boolean;
          kind: string;
          name: string;
          next_on: string;
          owner_id: string;
          starts_on: string;
        };
        ComputedFields: never;
        Insert: {
          account_id: string;
          category_id?: string | null;
          cents: number;
          created_at?: string;
          every: string;
          id?: string;
          is_subscription?: boolean;
          kind: string;
          name: string;
          next_on: string;
          owner_id?: string;
          starts_on: string;
        };
        Update: {
          account_id?: string;
          category_id?: string | null;
          cents?: number;
          created_at?: string;
          every?: string;
          id?: string;
          is_subscription?: boolean;
          kind?: string;
          name?: string;
          next_on?: string;
          owner_id?: string;
          starts_on?: string;
        };
        Relationships: [
          {
            foreignKeyName: "repeats_owner_id_account_id_fkey";
            columns: ["owner_id", "account_id"];
            isOneToOne: false;
            referencedRelation: "accounts";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "repeats_owner_id_kind_category_id_fkey";
            columns: ["owner_id", "kind", "category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["owner_id", "kind", "id"];
          },
        ];
      };
      splits: {
        Row: {
          cents: number;
          entry_id: string;
          owner_id: string;
          person_id: string;
        };
        ComputedFields: never;
        Insert: {
          cents: number;
          entry_id: string;
          owner_id?: string;
          person_id: string;
        };
        Update: {
          cents?: number;
          entry_id?: string;
          owner_id?: string;
          person_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "splits_owner_id_entry_id_fkey";
            columns: ["owner_id", "entry_id"];
            isOneToOne: false;
            referencedRelation: "entries";
            referencedColumns: ["owner_id", "id"];
          },
          {
            foreignKeyName: "splits_owner_id_person_id_fkey";
            columns: ["owner_id", "person_id"];
            isOneToOne: false;
            referencedRelation: "people";
            referencedColumns: ["owner_id", "id"];
          },
        ];
      };
      vaccines: {
        Row: {
          created_at: string;
          day: string;
          id: string;
          name: string;
          next_on: string | null;
          note: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day: string;
          id?: string;
          name: string;
          next_on?: string | null;
          note?: string;
          owner_id?: string;
        };
        Update: {
          created_at?: string;
          day?: string;
          id?: string;
          name?: string;
          next_on?: string | null;
          note?: string;
          owner_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vaccines_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      weights: {
        Row: {
          day: string;
          grams: number;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          day: string;
          grams: number;
          owner_id?: string;
        };
        Update: {
          day?: string;
          grams?: number;
          owner_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "weights_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
      workouts: {
        Row: {
          created_at: string;
          day: string;
          id: string;
          minutes: number;
          name: string;
          note: string;
          owner_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day: string;
          id?: string;
          minutes: number;
          name: string;
          note?: string;
          owner_id?: string;
        };
        Update: {
          created_at?: string;
          day?: string;
          id?: string;
          minutes?: number;
          name?: string;
          note?: string;
          owner_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "workouts_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: false;
            referencedRelation: "health_agreements";
            referencedColumns: ["owner_id"];
          },
        ];
      };
    };
    Views: {
      account_balances: {
        Row: {
          account_id: string;
          cents: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      daily_spending: {
        Row: {
          cents: number | null;
          day: string;
        };
        ComputedFields: never;
        Relationships: [];
      };
      debt_moves: {
        Row: {
          cents: number | null;
          created_at: string | null;
          entry_id: string | null;
          happened_on: string | null;
          is_payback: boolean | null;
          person_id: string | null;
          trip_id: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      goal_totals: {
        Row: {
          cents: number;
          goal_id: string;
        };
        ComputedFields: never;
        Relationships: [];
      };
      habit_weeks: {
        Row: {
          done: number;
          habit_id: string;
          monday: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      monthly_set_aside: {
        Row: {
          cents: number | null;
          month: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      monthly_totals: {
        Row: {
          category_id: string | null;
          cents: number | null;
          kind: string;
          month: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      person_balances: {
        Row: {
          cents: number;
          person_id: string;
        };
        ComputedFields: never;
        Relationships: [];
      };
      trip_balances: {
        Row: {
          cents: number | null;
          person_id: string | null;
          trip_id: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      trip_totals: {
        Row: {
          full_cents: number;
          own_cents: number;
          trip_id: string;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      buy_list_item: {
        Args: { in_entry: Json; in_item: string };
        Returns: string;
      };
      check_balance: {
        Args: {
          entry_note: string;
          in_account: string;
          on_day: string;
          real_cents: number;
          shown_cents: number;
        };
        Returns: undefined;
      };
      coming_repeats: {
        Args: { first_day: string; last_day: string };
        Returns: {
          day: string;
          repeat_id: string;
        }[];
      };
      confirm_repeat: {
        Args: {
          due_on: string;
          in_account: string;
          in_cents: number;
          in_day: string;
          in_repeat: string;
        };
        Returns: undefined;
      };
      delete_account: { Args: Record<PropertyKey, never>; Returns: undefined };
      describe_assistant_key: {
        Args: { in_key: string };
        Returns: {
          may: string[];
          tracks: string[];
        }[];
      };
      end_plan_item: { Args: { in_id: string }; Returns: undefined };
      export_account: { Args: Record<PropertyKey, never>; Returns: Json };
      find_entries: {
        Args: {
          first_day?: string;
          in_account?: string;
          in_category?: string;
          last_day?: string;
          of_kind?: string;
          without_category?: boolean;
          words?: string;
        };
        Returns: {
          account_id: string | null;
          category_id: string | null;
          cents: number;
          created_at: string;
          happened_on: string;
          id: string;
          kind: string;
          note: string;
          others_cents: number;
          owner_id: string;
          person_id: string | null;
          to_account_id: string | null;
          trip_id: string | null;
          trip_kind: string;
        }[];
        SetofOptions: {
          from: "*";
          to: "entries";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      open_assistant_key: {
        Args: { in_key: string };
        Returns: {
          may: string[];
          owner_id: string;
          tracks: string[];
        }[];
      };
      open_debts: {
        Args: Record<PropertyKey, never>;
        Returns: {
          cents: number;
          person_id: string;
          trip_id: string;
        }[];
      };
      read_body_logs: {
        Args: { first_day: string; in_key: string; last_day: string };
        Returns: Json;
      };
      renew_health_agreement: {
        Args: { in_version: number };
        Returns: undefined;
      };
      repeat_dates: {
        Args: { every: string; last_day: string; starts_on: string };
        Returns: string[];
      };
      save_entry: {
        Args: {
          in_account?: string;
          in_category?: string;
          in_cents: number;
          in_day: string;
          in_id?: string;
          in_kind: string;
          in_note?: string;
          in_person?: string;
          in_to_account?: string;
          in_trip?: string;
          own_parts?: number;
          shares?: Json;
          split_by?: string;
        };
        Returns: string;
      };
      save_plan_item: {
        Args: {
          in_days: string[];
          in_id: string;
          in_minutes: number;
          in_title: string;
        };
        Returns: undefined;
      };
      skip_repeat: {
        Args: { due_on: string; in_repeat: string };
        Returns: undefined;
      };
      tick_plan_item: {
        Args: { in_day: string; in_done: boolean; in_id: string };
        Returns: undefined;
      };
      total_entries: {
        Args: {
          first_day?: string;
          in_account?: string;
          in_category?: string;
          last_day?: string;
          of_kind?: string;
          without_category?: boolean;
          words?: string;
        };
        Returns: {
          found: number;
          gained_cents: number;
          moved_cents: number;
          received_cents: number;
          spent_cents: number;
        }[];
      };
      turn_module: {
        Args: { in_module: string; in_on: boolean };
        Returns: undefined;
      };
      undo_change: { Args: { in_request: string }; Returns: undefined };
      unskip_repeat: {
        Args: { due_on: string; in_repeat: string };
        Returns: undefined;
      };
      write_body_logs: {
        Args: { in_action: string; in_key: string; in_logs: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
