export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      _terminology_audit_backup: {
        Row: {
          backed_up_at: string | null
          explanation: string | null
          id: string | null
          options: Json | null
          question_number: number | null
          stem: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          options?: Json | null
          question_number?: number | null
          stem?: string | null
        }
        Update: {
          backed_up_at?: string | null
          explanation?: string | null
          id?: string | null
          options?: Json | null
          question_number?: number | null
          stem?: string | null
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string | null
          created_by: string | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      app_feedback: {
        Row: {
          created_at: string
          id: string
          message: string
          page_context: string | null
          rating: number | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          page_context?: string | null
          rating?: number | null
          status?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          page_context?: string | null
          rating?: number | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      case_clusters: {
        Row: {
          created_at: string | null
          created_by: string | null
          eco_version_id: string | null
          id: string
          media: Json | null
          org_id: string | null
          primary_domain_id: string | null
          reviewed_by: string | null
          scenario_text: string
          status: Database["public"]["Enums"]["item_status"] | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          eco_version_id?: string | null
          id?: string
          media?: Json | null
          org_id?: string | null
          primary_domain_id?: string | null
          reviewed_by?: string | null
          scenario_text: string
          status?: Database["public"]["Enums"]["item_status"] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          eco_version_id?: string | null
          id?: string
          media?: Json | null
          org_id?: string | null
          primary_domain_id?: string | null
          reviewed_by?: string | null
          scenario_text?: string
          status?: Database["public"]["Enums"]["item_status"] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "case_clusters_eco_version_id_fkey"
            columns: ["eco_version_id"]
            isOneToOne: false
            referencedRelation: "eco_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_clusters_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_clusters_primary_domain_id_fkey"
            columns: ["primary_domain_id"]
            isOneToOne: false
            referencedRelation: "eco_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      case_clusters_backup_20261219: {
        Row: {
          backed_up_at: string | null
          id: string | null
          scenario_text: string | null
          status: Database["public"]["Enums"]["item_status"] | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          id?: string | null
          scenario_text?: string | null
          status?: Database["public"]["Enums"]["item_status"] | null
        }
        Update: {
          backed_up_at?: string | null
          id?: string | null
          scenario_text?: string | null
          status?: Database["public"]["Enums"]["item_status"] | null
        }
        Relationships: []
      }
      course_unit_tasks: {
        Row: {
          course_unit_id: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          course_unit_id: string
          task_id: string
        }
        Update: {
          course_unit_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_unit_tasks_course_unit_id_fkey"
            columns: ["course_unit_id"]
            isOneToOne: false
            referencedRelation: "course_units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_unit_tasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "eco_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_unit_tasks_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_coverage"
            referencedColumns: ["task_id"]
          },
        ]
      }
      course_units: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          sequence: number
          status: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          sequence: number
          status?: string
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          sequence?: number
          status?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      diplomas: {
        Row: {
          diploma_type: string
          exam_id: string
          id: string
          issued_at: string
          score_by_domain: Json | null
          score_pct: number
          threshold_pct: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          diploma_type?: string
          exam_id: string
          id?: string
          issued_at?: string
          score_by_domain?: Json | null
          score_pct: number
          threshold_pct: number
          user_id: string
        }
        Update: {
          diploma_type?: string
          exam_id?: string
          id?: string
          issued_at?: string
          score_by_domain?: Json | null
          score_pct?: number
          threshold_pct?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diplomas_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
        ]
      }
      eco_domains: {
        Row: {
          code: string
          eco_version_id: string | null
          id: string
          name: string
          sort_order: number
          weight_pct: number
        }
        ComputedFields: never
        Insert: {
          code: string
          eco_version_id?: string | null
          id?: string
          name: string
          sort_order: number
          weight_pct: number
        }
        Update: {
          code?: string
          eco_version_id?: string | null
          id?: string
          name?: string
          sort_order?: number
          weight_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "eco_domains_eco_version_id_fkey"
            columns: ["eco_version_id"]
            isOneToOne: false
            referencedRelation: "eco_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      eco_enablers: {
        Row: {
          description: string
          id: string
          sort_order: number
          task_id: string | null
        }
        ComputedFields: never
        Insert: {
          description: string
          id?: string
          sort_order: number
          task_id?: string | null
        }
        Update: {
          description?: string
          id?: string
          sort_order?: number
          task_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "eco_enablers_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "eco_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eco_enablers_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_coverage"
            referencedColumns: ["task_id"]
          },
        ]
      }
      eco_tasks: {
        Row: {
          domain_id: string | null
          id: string
          sort_order: number
          task_number: number
          title: string
        }
        ComputedFields: never
        Insert: {
          domain_id?: string | null
          id?: string
          sort_order: number
          task_number: number
          title: string
        }
        Update: {
          domain_id?: string | null
          id?: string
          sort_order?: number
          task_number?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "eco_tasks_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "eco_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      eco_versions: {
        Row: {
          created_at: string | null
          effective_date: string
          id: string
          is_active: boolean | null
          label: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          effective_date: string
          id?: string
          is_active?: boolean | null
          label: string
        }
        Update: {
          created_at?: string | null
          effective_date?: string
          id?: string
          is_active?: boolean | null
          label?: string
        }
        Relationships: []
      }
      email_log: {
        Row: {
          created_at: string
          dedupe_key: string | null
          error: string | null
          id: string
          kind: string
          org_id: string | null
          provider_id: string | null
          status: string
          subject: string | null
          to_email: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key?: string | null
          error?: string | null
          id?: string
          kind: string
          org_id?: string | null
          provider_id?: string | null
          status: string
          subject?: string | null
          to_email: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          dedupe_key?: string | null
          error?: string | null
          id?: string
          kind?: string
          org_id?: string | null
          provider_id?: string | null
          status?: string
          subject?: string | null
          to_email?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_log_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_items: {
        Row: {
          answered_at: string | null
          cluster_id: string | null
          error_type_chosen:
            | Database["public"]["Enums"]["error_type_enum"]
            | null
          exam_id: string | null
          id: string
          is_correct: boolean | null
          is_pretest: boolean | null
          marked_for_review: boolean | null
          order_index: number
          question_id: string | null
          section_number: number | null
          time_spent_seconds: number | null
          user_answer: Json | null
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          cluster_id?: string | null
          error_type_chosen?:
            | Database["public"]["Enums"]["error_type_enum"]
            | null
          exam_id?: string | null
          id?: string
          is_correct?: boolean | null
          is_pretest?: boolean | null
          marked_for_review?: boolean | null
          order_index: number
          question_id?: string | null
          section_number?: number | null
          time_spent_seconds?: number | null
          user_answer?: Json | null
        }
        Update: {
          answered_at?: string | null
          cluster_id?: string | null
          error_type_chosen?:
            | Database["public"]["Enums"]["error_type_enum"]
            | null
          exam_id?: string | null
          id?: string
          is_correct?: boolean | null
          is_pretest?: boolean | null
          marked_for_review?: boolean | null
          order_index?: number
          question_id?: string | null
          section_number?: number | null
          time_spent_seconds?: number | null
          user_answer?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "exam_items_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "case_clusters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_items_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_items_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "v_questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_sections: {
        Row: {
          exam_id: string | null
          finished_at: string | null
          id: string
          section_number: number
          started_at: string | null
          status: string
          time_limit_seconds: number
          total_questions: number
        }
        ComputedFields: never
        Insert: {
          exam_id?: string | null
          finished_at?: string | null
          id?: string
          section_number: number
          started_at?: string | null
          status?: string
          time_limit_seconds: number
          total_questions: number
        }
        Update: {
          exam_id?: string | null
          finished_at?: string | null
          id?: string
          section_number?: number
          started_at?: string | null
          status?: string
          time_limit_seconds?: number
          total_questions?: number
        }
        Relationships: [
          {
            foreignKeyName: "exam_sections_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
        ]
      }
      exams: {
        Row: {
          break_extension_seconds: number
          breaks_used: number
          config: Json | null
          finished_at: string | null
          id: string
          license_id: string | null
          mode: Database["public"]["Enums"]["exam_mode"]
          new_items_count: number | null
          paused_at: string | null
          repeated_items_count: number | null
          score_by_approach: Json | null
          score_by_domain: Json | null
          score_pct: number | null
          started_at: string | null
          status: string | null
          time_limit_seconds: number | null
          total_questions: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          break_extension_seconds?: number
          breaks_used?: number
          config?: Json | null
          finished_at?: string | null
          id?: string
          license_id?: string | null
          mode?: Database["public"]["Enums"]["exam_mode"]
          new_items_count?: number | null
          paused_at?: string | null
          repeated_items_count?: number | null
          score_by_approach?: Json | null
          score_by_domain?: Json | null
          score_pct?: number | null
          started_at?: string | null
          status?: string | null
          time_limit_seconds?: number | null
          total_questions: number
          user_id: string
        }
        Update: {
          break_extension_seconds?: number
          breaks_used?: number
          config?: Json | null
          finished_at?: string | null
          id?: string
          license_id?: string | null
          mode?: Database["public"]["Enums"]["exam_mode"]
          new_items_count?: number | null
          paused_at?: string | null
          repeated_items_count?: number | null
          score_by_approach?: Json | null
          score_by_domain?: Json | null
          score_pct?: number | null
          started_at?: string | null
          status?: string | null
          time_limit_seconds?: number | null
          total_questions?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exams_license_id_fkey"
            columns: ["license_id"]
            isOneToOne: false
            referencedRelation: "licenses"
            referencedColumns: ["id"]
          },
        ]
      }
      generation_jobs: {
        Row: {
          approach: Database["public"]["Enums"]["approach_type"] | null
          completed_at: string | null
          connector_id: string | null
          count_failed: number | null
          count_generated: number | null
          count_requested: number
          created_at: string | null
          difficulty_max: number | null
          difficulty_min: number | null
          error_message: string | null
          focus_tags: string[] | null
          format: Database["public"]["Enums"]["item_format"]
          id: string
          org_id: string | null
          requested_by: string | null
          started_at: string | null
          status: string
          task_ids: string[]
        }
        ComputedFields: never
        Insert: {
          approach?: Database["public"]["Enums"]["approach_type"] | null
          completed_at?: string | null
          connector_id?: string | null
          count_failed?: number | null
          count_generated?: number | null
          count_requested: number
          created_at?: string | null
          difficulty_max?: number | null
          difficulty_min?: number | null
          error_message?: string | null
          focus_tags?: string[] | null
          format?: Database["public"]["Enums"]["item_format"]
          id?: string
          org_id?: string | null
          requested_by?: string | null
          started_at?: string | null
          status?: string
          task_ids: string[]
        }
        Update: {
          approach?: Database["public"]["Enums"]["approach_type"] | null
          completed_at?: string | null
          connector_id?: string | null
          count_failed?: number | null
          count_generated?: number | null
          count_requested?: number
          created_at?: string | null
          difficulty_max?: number | null
          difficulty_min?: number | null
          error_message?: string | null
          focus_tags?: string[] | null
          format?: Database["public"]["Enums"]["item_format"]
          id?: string
          org_id?: string | null
          requested_by?: string | null
          started_at?: string | null
          status?: string
          task_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "generation_jobs_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "llm_connectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generation_jobs_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      glossary_terms: {
        Row: {
          category: string
          created_at: string
          definition: string
          id: string
          term: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          definition: string
          id?: string
          term: string
        }
        Update: {
          category?: string
          created_at?: string
          definition?: string
          id?: string
          term?: string
        }
        Relationships: []
      }
      licenses: {
        Row: {
          created_at: string | null
          expires_at: string
          free_full_sim_used: boolean
          free_half_sim_used: boolean
          id: string
          org_id: string | null
          plan_id: string | null
          starts_at: string | null
          status: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at: string
          free_full_sim_used?: boolean
          free_half_sim_used?: boolean
          id?: string
          org_id?: string | null
          plan_id?: string | null
          starts_at?: string | null
          status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          free_full_sim_used?: boolean
          free_half_sim_used?: boolean
          id?: string
          org_id?: string | null
          plan_id?: string | null
          starts_at?: string | null
          status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "licenses_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "licenses_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      llm_connectors: {
        Row: {
          api_base_url: string | null
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          is_auditor: boolean
          is_default: boolean
          model_id: string
          name: string
          provider: string
          secret_id: string
        }
        ComputedFields: never
        Insert: {
          api_base_url?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          is_auditor?: boolean
          is_default?: boolean
          model_id: string
          name: string
          provider: string
          secret_id: string
        }
        Update: {
          api_base_url?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          is_auditor?: boolean
          is_default?: boolean
          model_id?: string
          name?: string
          provider?: string
          secret_id?: string
        }
        Relationships: []
      }
      newsletter_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          source?: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          source: string
          status: string
          synced_to_resend_at: string | null
          synced_to_substack_at: string | null
          unsubscribed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          source?: string
          status?: string
          synced_to_resend_at?: string | null
          synced_to_substack_at?: string | null
          unsubscribed_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          source?: string
          status?: string
          synced_to_resend_at?: string | null
          synced_to_substack_at?: string | null
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      orders: {
        Row: {
          currency: string
          id: string
          license_id: string | null
          plan_id: string
          price_cents_charged: number
          purchased_at: string
          status: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          currency?: string
          id?: string
          license_id?: string | null
          plan_id: string
          price_cents_charged: number
          purchased_at?: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          user_id: string
        }
        Update: {
          currency?: string
          id?: string
          license_id?: string | null
          plan_id?: string
          price_cents_charged?: number
          purchased_at?: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_license_id_fkey"
            columns: ["license_id"]
            isOneToOne: false
            referencedRelation: "licenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      org_ai_usage: {
        Row: {
          actor: string | null
          created_at: string
          id: string
          import_id: string | null
          kind: string
          org_id: string
          question_id: string | null
          units: number
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          created_at?: string
          id?: string
          import_id?: string | null
          kind: string
          org_id: string
          question_id?: string | null
          units?: number
        }
        Update: {
          actor?: string | null
          created_at?: string
          id?: string
          import_id?: string | null
          kind?: string
          org_id?: string
          question_id?: string | null
          units?: number
        }
        Relationships: [
          {
            foreignKeyName: "org_ai_usage_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_members: {
        Row: {
          created_at: string
          created_by: string | null
          org_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          org_id: string
          role: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          org_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          branding: NonNullable<Json>
          contact_email: string | null
          contract_starts_at: string
          created_at: string
          id: string
          license_expires_at: string
          monthly_generation_quota: number
          monthly_import_quota: number | null
          monthly_improve_quota: number | null
          name: string
          quality_tier: string
          school_plan_code: string | null
          seats_limit: number
          slug: string
          status: string
          subdomain: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          branding?: NonNullable<Json>
          contact_email?: string | null
          contract_starts_at?: string
          created_at?: string
          id?: string
          license_expires_at?: string
          monthly_generation_quota?: number
          monthly_import_quota?: number | null
          monthly_improve_quota?: number | null
          name: string
          quality_tier?: string
          school_plan_code?: string | null
          seats_limit?: number
          slug: string
          status?: string
          subdomain?: string | null
          updated_at?: string
        }
        Update: {
          branding?: NonNullable<Json>
          contact_email?: string | null
          contract_starts_at?: string
          created_at?: string
          id?: string
          license_expires_at?: string
          monthly_generation_quota?: number
          monthly_import_quota?: number | null
          monthly_improve_quota?: number | null
          name?: string
          quality_tier?: string
          school_plan_code?: string | null
          seats_limit?: number
          slug?: string
          status?: string
          subdomain?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organizations_school_plan_code_fkey"
            columns: ["school_plan_code"]
            isOneToOne: false
            referencedRelation: "school_plans"
            referencedColumns: ["code"]
          },
        ]
      }
      partner_contact_submissions: {
        Row: {
          created_at: string
          email: string
          empresa: string
          id: string
          ip_address: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          empresa: string
          id?: string
          ip_address: string
          nombre: string
        }
        Update: {
          created_at?: string
          email?: string
          empresa?: string
          id?: string
          ip_address?: string
          nombre?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          code: Database["public"]["Enums"]["plan_code"]
          currency: string | null
          duration_months: number
          full_sim_limit: number | null
          id: string
          includes_adaptive_engine: boolean | null
          includes_analytics: boolean | null
          includes_practicum_full: boolean | null
          name: string
          price_cents: number
          stripe_price_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: Database["public"]["Enums"]["plan_code"]
          currency?: string | null
          duration_months: number
          full_sim_limit?: number | null
          id?: string
          includes_adaptive_engine?: boolean | null
          includes_analytics?: boolean | null
          includes_practicum_full?: boolean | null
          name: string
          price_cents: number
          stripe_price_id?: string | null
        }
        Update: {
          code?: Database["public"]["Enums"]["plan_code"]
          currency?: string | null
          duration_months?: number
          full_sim_limit?: number | null
          id?: string
          includes_adaptive_engine?: boolean | null
          includes_analytics?: boolean | null
          includes_practicum_full?: boolean | null
          name?: string
          price_cents?: number
          stripe_price_id?: string | null
        }
        Relationships: []
      }
      question_imports: {
        Row: {
          created_at: string
          created_by: string | null
          filename: string | null
          finished_at: string | null
          id: string
          inserted: number
          org_id: string | null
          received: number
          report: Json | null
          skipped: number
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          filename?: string | null
          finished_at?: string | null
          id?: string
          inserted?: number
          org_id?: string | null
          received?: number
          report?: Json | null
          skipped?: number
          status?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          filename?: string | null
          finished_at?: string | null
          id?: string
          inserted?: number
          org_id?: string | null
          received?: number
          report?: Json | null
          skipped?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_imports_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      question_rejections: {
        Row: {
          format: string
          id: string
          org_id: string | null
          question_id: string | null
          question_number: number
          reason: string
          rejected_at: string
          rejected_by: string
          stem_snapshot: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          format: string
          id?: string
          org_id?: string | null
          question_id?: string | null
          question_number: number
          reason: string
          rejected_at?: string
          rejected_by: string
          stem_snapshot: string
          task_id: string
        }
        Update: {
          format?: string
          id?: string
          org_id?: string | null
          question_id?: string | null
          question_number?: number
          reason?: string
          rejected_at?: string
          rejected_by?: string
          stem_snapshot?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_rejections_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_rejections_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_rejections_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "v_questions_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_rejections_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "eco_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_rejections_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_coverage"
            referencedColumns: ["task_id"]
          },
        ]
      }
      question_reports: {
        Row: {
          comment: string
          created_at: string
          exam_id: string | null
          id: string
          question_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment: string
          created_at?: string
          exam_id?: string | null
          id?: string
          question_id: string
          status?: string
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string
          exam_id?: string | null
          id?: string
          question_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_reports_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_reports_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_reports_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "v_questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      question_tag_defs: {
        Row: {
          code: string
          exclusive: boolean
          label: string
          sort_order: number
          tag_type: string
          tag_type_label: string
          target_pct: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          exclusive: boolean
          label: string
          sort_order: number
          tag_type: string
          tag_type_label: string
          target_pct?: number | null
        }
        Update: {
          code?: string
          exclusive?: boolean
          label?: string
          sort_order?: number
          tag_type?: string
          tag_type_label?: string
          target_pct?: number | null
        }
        Relationships: []
      }
      question_tags: {
        Row: {
          question_id: string
          tag_code: string
        }
        ComputedFields: never
        Insert: {
          question_id: string
          tag_code: string
        }
        Update: {
          question_id?: string
          tag_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_tags_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_tags_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "v_questions_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "question_tags_tag_code_fkey"
            columns: ["tag_code"]
            isOneToOne: false
            referencedRelation: "question_tag_defs"
            referencedColumns: ["code"]
          },
        ]
      }
      questions: {
        Row: {
          approach: Database["public"]["Enums"]["approach_type"]
          cluster_id: string | null
          correct_answer: NonNullable<Json>
          correction_at: string | null
          correction_count: number
          correction_notes: string | null
          correction_status: string | null
          created_at: string | null
          created_by: string | null
          difficulty: number | null
          eco_version_id: string | null
          enabler_ids: string[] | null
          explanation: string
          focus_tags: string[] | null
          format: Database["public"]["Enums"]["item_format"]
          generation_job_id: string | null
          id: string
          import_id: string | null
          item_type: Database["public"]["Enums"]["item_type"]
          options: NonNullable<Json>
          org_id: string | null
          origin: string
          performance_domain:
            | Database["public"]["Enums"]["performance_domain_type"]
            | null
          practicum_payload: Json | null
          process_group:
            | Database["public"]["Enums"]["process_group_type"]
            | null
          quality_checked_at: string | null
          quality_report: Json | null
          quality_status: string
          question_number: number
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["item_status"] | null
          stem: string
          task_id: string
          times_answered: number | null
          times_correct: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          approach: Database["public"]["Enums"]["approach_type"]
          cluster_id?: string | null
          correct_answer: NonNullable<Json>
          correction_at?: string | null
          correction_count?: number
          correction_notes?: string | null
          correction_status?: string | null
          created_at?: string | null
          created_by?: string | null
          difficulty?: number | null
          eco_version_id?: string | null
          enabler_ids?: string[] | null
          explanation: string
          focus_tags?: string[] | null
          format?: Database["public"]["Enums"]["item_format"]
          generation_job_id?: string | null
          id?: string
          import_id?: string | null
          item_type?: Database["public"]["Enums"]["item_type"]
          options: NonNullable<Json>
          org_id?: string | null
          origin?: string
          performance_domain?:
            | Database["public"]["Enums"]["performance_domain_type"]
            | null
          practicum_payload?: Json | null
          process_group?:
            | Database["public"]["Enums"]["process_group_type"]
            | null
          quality_checked_at?: string | null
          quality_report?: Json | null
          quality_status?: string
          question_number?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["item_status"] | null
          stem: string
          task_id: string
          times_answered?: number | null
          times_correct?: number | null
          updated_at?: string | null
        }
        Update: {
          approach?: Database["public"]["Enums"]["approach_type"]
          cluster_id?: string | null
          correct_answer?: NonNullable<Json>
          correction_at?: string | null
          correction_count?: number
          correction_notes?: string | null
          correction_status?: string | null
          created_at?: string | null
          created_by?: string | null
          difficulty?: number | null
          eco_version_id?: string | null
          enabler_ids?: string[] | null
          explanation?: string
          focus_tags?: string[] | null
          format?: Database["public"]["Enums"]["item_format"]
          generation_job_id?: string | null
          id?: string
          import_id?: string | null
          item_type?: Database["public"]["Enums"]["item_type"]
          options?: NonNullable<Json>
          org_id?: string | null
          origin?: string
          performance_domain?:
            | Database["public"]["Enums"]["performance_domain_type"]
            | null
          practicum_payload?: Json | null
          process_group?:
            | Database["public"]["Enums"]["process_group_type"]
            | null
          quality_checked_at?: string | null
          quality_report?: Json | null
          quality_status?: string
          question_number?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["item_status"] | null
          stem?: string
          task_id?: string
          times_answered?: number | null
          times_correct?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "case_clusters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_eco_version_id_fkey"
            columns: ["eco_version_id"]
            isOneToOne: false
            referencedRelation: "eco_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_generation_job_id_fkey"
            columns: ["generation_job_id"]
            isOneToOne: false
            referencedRelation: "generation_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "question_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "eco_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_coverage"
            referencedColumns: ["task_id"]
          },
        ]
      }
      questions_backup_20261219: {
        Row: {
          backed_up_at: string | null
          correct_answer: Json | null
          correction_count: number | null
          correction_notes: string | null
          correction_status: string | null
          explanation: string | null
          id: string | null
          options: Json | null
          question_number: number | null
          status: Database["public"]["Enums"]["item_status"] | null
          stem: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          correct_answer?: Json | null
          correction_count?: number | null
          correction_notes?: string | null
          correction_status?: string | null
          explanation?: string | null
          id?: string | null
          options?: Json | null
          question_number?: number | null
          status?: Database["public"]["Enums"]["item_status"] | null
          stem?: string | null
        }
        Update: {
          backed_up_at?: string | null
          correct_answer?: Json | null
          correction_count?: number | null
          correction_notes?: string | null
          correction_status?: string | null
          explanation?: string | null
          id?: string | null
          options?: Json | null
          question_number?: number | null
          status?: Database["public"]["Enums"]["item_status"] | null
          stem?: string | null
        }
        Relationships: []
      }
      recommended_task_completions: {
        Row: {
          completed_at: string
          exam_id: string | null
          id: string
          questions_answered: number
          questions_correct: number
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          exam_id?: string | null
          id?: string
          questions_answered?: number
          questions_correct?: number
          task_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          exam_id?: string | null
          id?: string
          questions_answered?: number
          questions_correct?: number
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recommended_task_completions_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "exams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recommended_task_completions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "eco_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recommended_task_completions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_coverage"
            referencedColumns: ["task_id"]
          },
        ]
      }
      retargeting_signals: {
        Row: {
          created_at: string | null
          detail: Json | null
          id: string
          processed: boolean | null
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          detail?: Json | null
          id?: string
          processed?: boolean | null
          reason: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          detail?: Json | null
          id?: string
          processed?: boolean | null
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      school_contracts: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          id: string
          invoice_ref: string | null
          notes: string | null
          org_id: string
          paid_at: string | null
          payment_method: string
          payment_status: string
          period_end: string
          period_start: string
          plan_code: string
          price_per_student_cents: number
          stripe_invoice_id: string | null
          students_included: number | null
          total_cents: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency: string
          id?: string
          invoice_ref?: string | null
          notes?: string | null
          org_id: string
          paid_at?: string | null
          payment_method?: string
          payment_status?: string
          period_end: string
          period_start: string
          plan_code: string
          price_per_student_cents: number
          stripe_invoice_id?: string | null
          students_included?: number | null
          total_cents: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          invoice_ref?: string | null
          notes?: string | null
          org_id?: string
          paid_at?: string | null
          payment_method?: string
          payment_status?: string
          period_end?: string
          period_start?: string
          plan_code?: string
          price_per_student_cents?: number
          stripe_invoice_id?: string | null
          students_included?: number | null
          total_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "school_contracts_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "school_contracts_plan_code_fkey"
            columns: ["plan_code"]
            isOneToOne: false
            referencedRelation: "school_plans"
            referencedColumns: ["code"]
          },
        ]
      }
      school_plans: {
        Row: {
          allows_subdomain: boolean
          code: string
          created_at: string
          currency: string
          is_active: boolean
          monthly_generation_quota: number
          monthly_import_quota: number
          monthly_improve_quota: number
          name: string
          price_per_student_cents: number
          region: string
          sort_order: number
          students_per_year: number | null
        }
        ComputedFields: never
        Insert: {
          allows_subdomain?: boolean
          code: string
          created_at?: string
          currency?: string
          is_active?: boolean
          monthly_generation_quota?: number
          monthly_import_quota?: number
          monthly_improve_quota?: number
          name: string
          price_per_student_cents: number
          region: string
          sort_order?: number
          students_per_year?: number | null
        }
        Update: {
          allows_subdomain?: boolean
          code?: string
          created_at?: string
          currency?: string
          is_active?: boolean
          monthly_generation_quota?: number
          monthly_import_quota?: number
          monthly_improve_quota?: number
          name?: string
          price_per_student_cents?: number
          region?: string
          sort_order?: number
          students_per_year?: number | null
        }
        Relationships: []
      }
      training_leads: {
        Row: {
          company: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          message: string | null
          phone: string | null
          source: string
          status: string
          training_interest: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          message?: string | null
          phone?: string | null
          source?: string
          status?: string
          training_interest?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          message?: string | null
          phone?: string | null
          source?: string
          status?: string
          training_interest?: string
        }
        Relationships: []
      }
      user_error_type_stats: {
        Row: {
          error_type: Database["public"]["Enums"]["error_type_enum"]
          last_seen_at: string | null
          occurrences: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          error_type: Database["public"]["Enums"]["error_type_enum"]
          last_seen_at?: string | null
          occurrences?: number | null
          user_id: string
        }
        Update: {
          error_type?: Database["public"]["Enums"]["error_type_enum"]
          last_seen_at?: string | null
          occurrences?: number | null
          user_id?: string
        }
        Relationships: []
      }
      user_task_mastery: {
        Row: {
          attempts: number | null
          correct: number | null
          last_attempt_at: string | null
          mastery_pct: number | null
          task_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          correct?: number | null
          last_attempt_at?: string | null
          mastery_pct?: never
          task_id: string
          user_id: string
        }
        Update: {
          attempts?: number | null
          correct?: number | null
          last_attempt_at?: string | null
          mastery_pct?: never
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_task_mastery_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "eco_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_task_mastery_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_coverage"
            referencedColumns: ["task_id"]
          },
        ]
      }
    }
    Views: {
      v_exam_stats: {
        Row: {
          avg_score_pct: number | null
          first_exam_at: string | null
          last_exam_at: string | null
          mode: Database["public"]["Enums"]["exam_mode"] | null
          status: string | null
          total_exams: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_question_stats: {
        Row: {
          approach: string | null
          cluster_id: string | null
          cluster_scenario: string | null
          correct_answer: Json | null
          correction_count: number | null
          correction_notes: string | null
          correction_status: string | null
          created_at: string | null
          difficulty: number | null
          domain_code: string | null
          domain_name: string | null
          explanation: string | null
          focus_tags: string[] | null
          format: string | null
          generation_connector_id: string | null
          generation_connector_name: string | null
          generation_job_id: string | null
          generation_model_id: string | null
          generation_provider: string | null
          import_id: string | null
          item_type: string | null
          latest_rejection_reason: string | null
          open_reports_count: number | null
          options: Json | null
          org_id: string | null
          origin: string | null
          performance_domain: string | null
          process_group: string | null
          quality_report: Json | null
          quality_status: string | null
          question_id: string | null
          question_number: number | null
          status: string | null
          stem: string | null
          success_rate_pct: number | null
          tag_codes: string[] | null
          task_id: string | null
          task_title: string | null
          times_answered: number | null
          times_correct: number | null
          times_used_in_exams: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_questions_public: {
        Row: {
          approach: Database["public"]["Enums"]["approach_type"] | null
          cluster_id: string | null
          created_at: string | null
          difficulty: number | null
          domain_code: string | null
          focus_tags: string[] | null
          format: Database["public"]["Enums"]["item_format"] | null
          id: string | null
          item_type: Database["public"]["Enums"]["item_type"] | null
          performance_domain:
            | Database["public"]["Enums"]["performance_domain_type"]
            | null
          process_group:
            | Database["public"]["Enums"]["process_group_type"]
            | null
          question_number: number | null
          status: Database["public"]["Enums"]["item_status"] | null
          tag_codes: string[] | null
          task_id: string | null
          task_number: number | null
          task_title: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "questions_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "case_clusters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "eco_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "questions_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "v_task_coverage"
            referencedColumns: ["task_id"]
          },
        ]
      }
      v_task_coverage: {
        Row: {
          domain_code: string | null
          domain_name: string | null
          domain_sort_order: number | null
          domain_weight_pct: number | null
          draft_count: number | null
          in_review_count: number | null
          published_agile_hybrid: number | null
          published_count: number | null
          published_predictive: number | null
          task_id: string | null
          task_number: number | null
          task_title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      admin_exam_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          avg_score_pct: number
          mode: string
          status: string
          total_exams: number
        }[]
      }
      admin_list_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          current_expires_at: string
          current_plan_code: string
          email: string
          exams_taken: number
          is_admin: boolean
          last_exam_at: string
          last_sign_in_at: string
          latest_license_status: string
          paid_licenses_count: number
          signed_up_at: string
          user_id: string
        }[]
      }
      admin_mrr_trend: {
        Args: { p_granularity: string; p_periods?: number }
        Returns: {
          active_paid_licenses: number
          mrr_cents: number
          period_start: string
        }[]
      }
      admin_sales_by_plan: {
        Args: { p_from: string; p_to: string }
        Returns: {
          plan_code: string
          plan_name: string
          purchases: number
          revenue_cents: number
        }[]
      }
      admin_signups_vs_purchases: {
        Args: { p_granularity: string; p_periods?: number }
        Returns: {
          conversion_pct: number
          period_start: string
          purchases: number
          signups: number
        }[]
      }
      bank_review_queue: { Args: { p_secret: string }; Returns: Json }
      bank_review_secret_matches: {
        Args: { p_secret: string }
        Returns: boolean
      }
      expire_licenses: { Args: Record<PropertyKey, never>; Returns: undefined }
      find_user_id_by_email: { Args: { p_email: string }; Returns: string }
      get_question_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          approach: string
          cluster_id: string
          cluster_scenario: string
          correct_answer: Json
          correction_count: number
          correction_notes: string
          correction_status: string
          created_at: string
          difficulty: number
          domain_code: string
          domain_name: string
          explanation: string
          focus_tags: string[]
          format: string
          generation_connector_id: string
          generation_connector_name: string
          generation_job_id: string
          generation_model_id: string
          generation_provider: string
          item_type: string
          latest_rejection_reason: string
          open_reports_count: number
          options: Json
          org_id: string
          performance_domain: string
          process_group: string
          quality_report: Json
          quality_status: string
          question_id: string
          question_number: number
          status: string
          stem: string
          success_rate_pct: number
          tag_codes: string[]
          task_id: string
          task_title: string
          times_answered: number
          times_correct: number
          times_used_in_exams: number
        }[]
      }
      get_question_stats_v2: {
        Args: Record<PropertyKey, never>
        Returns: {
          approach: string
          cluster_id: string
          cluster_scenario: string
          correct_answer: Json
          correction_count: number
          correction_notes: string
          correction_status: string
          created_at: string
          difficulty: number
          domain_code: string
          domain_name: string
          explanation: string
          focus_tags: string[]
          format: string
          generation_connector_id: string
          generation_connector_name: string
          generation_job_id: string
          generation_model_id: string
          generation_provider: string
          import_id: string
          item_type: string
          latest_rejection_reason: string
          open_reports_count: number
          options: Json
          org_id: string
          origin: string
          performance_domain: string
          process_group: string
          quality_report: Json
          quality_status: string
          question_id: string
          question_number: number
          status: string
          stem: string
          success_rate_pct: number
          tag_codes: string[]
          task_id: string
          task_title: string
          times_answered: number
          times_correct: number
          times_used_in_exams: number
        }[]
      }
      get_untagged_ae_questions: {
        Args: { p_limit: number }
        Returns: {
          focus_tags: string[]
          format: string
          id: string
          performance_domain: string
          practicum_payload: Json
          process_group: string
          stem: string
        }[]
      }
      is_admin: { Args: { p_user_id: string }; Returns: boolean }
      is_org_admin: {
        Args: { p_org: string; p_user: string }
        Returns: boolean
      }
      is_org_member: {
        Args: { p_org: string; p_user: string }
        Returns: boolean
      }
      is_org_staff: {
        Args: { p_org: string; p_user: string }
        Returns: boolean
      }
      my_school_branding: { Args: Record<PropertyKey, never>; Returns: Json }
      notifications_secret_matches: {
        Args: { p_secret: string }
        Returns: boolean
      }
      org_ai_quota_remaining: {
        Args: { p_kind: string; p_org: string }
        Returns: number
      }
      org_generation_used: {
        Args: { p_month?: string; p_org: string }
        Returns: number
      }
      org_quota_remaining: { Args: { p_org: string }; Returns: number }
      org_role: { Args: { p_org: string; p_user: string }; Returns: string }
      org_seats_used: { Args: { p_org: string }; Returns: number }
      platform_school_overview: {
        Args: Record<PropertyKey, never>
        Returns: {
          admins: number
          contract_starts_at: string
          days_left: number
          generation_used_month: number
          last_contract_currency: string
          last_contract_payment_status: string
          last_contract_total_cents: number
          license_expires_at: string
          monthly_generation_quota: number
          name: string
          org_id: string
          plan_code: string
          plan_name: string
          questions_pending_review: number
          questions_published: number
          region: string
          reviewers: number
          seats_limit: number
          seats_used: number
          slug: string
          status: string
        }[]
      }
      platform_set_school_contract: {
        Args: {
          p_actor?: string
          p_invoice_ref?: string
          p_months: number
          p_notes?: string
          p_org: string
          p_payment_status?: string
          p_plan: string
          p_price_per_student_cents?: number
          p_start: string
          p_students?: number
        }
        Returns: {
          created_at: string
          created_by: string | null
          currency: string
          id: string
          invoice_ref: string | null
          notes: string | null
          org_id: string
          paid_at: string | null
          payment_method: string
          payment_status: string
          period_end: string
          period_start: string
          plan_code: string
          price_per_student_cents: number
          stripe_invoice_id: string | null
          students_included: number | null
          total_cents: number
        }
        SetofOptions: {
          from: "*"
          to: "school_contracts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      public_school_branding: {
        Args: { p_host?: string; p_slug?: string }
        Returns: Json
      }
      record_error_type: {
        Args: {
          p_error_type: Database["public"]["Enums"]["error_type_enum"]
          p_user_id: string
        }
        Returns: undefined
      }
      upsert_task_mastery: {
        Args: { p_is_correct: boolean; p_task_id: string; p_user_id: string }
        Returns: undefined
      }
      validate_bank_readiness: {
        Args: Record<PropertyKey, never>
        Returns: {
          published_count: number
          task_id: string
          task_title: string
        }[]
      }
      vault_create_secret_for_connector: {
        Args: { p_name: string; p_secret_value: string }
        Returns: string
      }
      vault_read_resend_api_key: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      vault_read_secret_for_connector: {
        Args: { p_secret_id: string }
        Returns: string
      }
    }
    Enums: {
      approach_type: "predictive" | "agile" | "hybrid"
      error_type_enum:
        | "knowledge"
        | "interpretation"
        | "sequence"
        | "role"
        | "approach"
        | "reading"
        | "analysis"
        | "time"
      exam_mode:
        | "full_sim"
        | "domain_drill"
        | "case_only"
        | "custom"
        | "unit_quiz"
        | "cumulative"
        | "half_sim"
      item_format:
        | "mc_single"
        | "mc_multi"
        | "matching"
        | "enhanced_matching"
        | "graphic_based"
        | "hotspot"
        | "pulldown"
      item_status: "draft" | "published" | "retired" | "rejected"
      item_type: "standalone" | "case_child" | "practicum"
      performance_domain_type:
        | "gobernanza"
        | "alcance"
        | "cronograma"
        | "finanzas"
        | "recursos"
        | "riesgos"
        | "interesados"
      plan_code: "basica_3m" | "premium_6m" | "free" | "premium_1m" | "escuela"
      process_group_type:
        | "initiation"
        | "planning"
        | "execution"
        | "monitoring_control"
        | "closing"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      approach_type: ["predictive", "agile", "hybrid"],
      error_type_enum: [
        "knowledge",
        "interpretation",
        "sequence",
        "role",
        "approach",
        "reading",
        "analysis",
        "time",
      ],
      exam_mode: [
        "full_sim",
        "domain_drill",
        "case_only",
        "custom",
        "unit_quiz",
        "cumulative",
        "half_sim",
      ],
      item_format: [
        "mc_single",
        "mc_multi",
        "matching",
        "enhanced_matching",
        "graphic_based",
        "hotspot",
        "pulldown",
      ],
      item_status: ["draft", "published", "retired", "rejected"],
      item_type: ["standalone", "case_child", "practicum"],
      performance_domain_type: [
        "gobernanza",
        "alcance",
        "cronograma",
        "finanzas",
        "recursos",
        "riesgos",
        "interesados",
      ],
      plan_code: ["basica_3m", "premium_6m", "free", "premium_1m", "escuela"],
      process_group_type: [
        "initiation",
        "planning",
        "execution",
        "monitoring_control",
        "closing",
      ],
    },
  },
} as const
