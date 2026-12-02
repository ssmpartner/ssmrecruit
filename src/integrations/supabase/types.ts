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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          created_at: string
          description: string
          id: string
          lead_id: string
          type: string
          user: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id: string
          lead_id: string
          type: string
          user?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          lead_id?: string
          type?: string
          user?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      agencies: {
        Row: {
          address: string
          allowed_cantons: string[]
          city: string
          color: string
          contact_email: string
          created_at: string
          id: string
          language: string
          latitude: number | null
          longitude: number | null
          manager_employee_id: string | null
          monthly_lead_quota: number | null
          name: string
          plz: string
          radius_km: number
          region: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          allowed_cantons?: string[]
          city?: string
          color?: string
          contact_email: string
          created_at?: string
          id: string
          language?: string
          latitude?: number | null
          longitude?: number | null
          manager_employee_id?: string | null
          monthly_lead_quota?: number | null
          name: string
          plz?: string
          radius_km?: number
          region?: string
          updated_at?: string
        }
        Update: {
          address?: string
          allowed_cantons?: string[]
          city?: string
          color?: string
          contact_email?: string
          created_at?: string
          id?: string
          language?: string
          latitude?: number | null
          longitude?: number | null
          manager_employee_id?: string | null
          monthly_lead_quota?: number | null
          name?: string
          plz?: string
          radius_km?: number
          region?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agencies_manager_employee_id_fkey"
            columns: ["manager_employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_deployments: {
        Row: {
          agency_id: string | null
          agent_id: string
          campaign_id: string | null
          candidate_id: string | null
          config: NonNullable<Json>
          created_at: string
          created_by_user: string
          deployed_at: string | null
          deployed_by: string
          deployment_scope: string
          end_at: string | null
          environment: string
          id: string
          is_enabled: boolean
          lead_source: string | null
          priority: number
          rollout_mode: string
          start_at: string | null
          status: string
          team_id: string | null
          test_group_id: string | null
          updated_at: string
          user_id: string | null
          version_id: string | null
        }
        ComputedFields: never
        Insert: {
          agency_id?: string | null
          agent_id: string
          campaign_id?: string | null
          candidate_id?: string | null
          config?: NonNullable<Json>
          created_at?: string
          created_by_user?: string
          deployed_at?: string | null
          deployed_by?: string
          deployment_scope?: string
          end_at?: string | null
          environment?: string
          id?: string
          is_enabled?: boolean
          lead_source?: string | null
          priority?: number
          rollout_mode?: string
          start_at?: string | null
          status?: string
          team_id?: string | null
          test_group_id?: string | null
          updated_at?: string
          user_id?: string | null
          version_id?: string | null
        }
        Update: {
          agency_id?: string | null
          agent_id?: string
          campaign_id?: string | null
          candidate_id?: string | null
          config?: NonNullable<Json>
          created_at?: string
          created_by_user?: string
          deployed_at?: string | null
          deployed_by?: string
          deployment_scope?: string
          end_at?: string | null
          environment?: string
          id?: string
          is_enabled?: boolean
          lead_source?: string | null
          priority?: number
          rollout_mode?: string
          start_at?: string | null
          status?: string
          team_id?: string | null
          test_group_id?: string | null
          updated_at?: string
          user_id?: string | null
          version_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_deployments_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_agent_deployments_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "ai_agent_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_versions: {
        Row: {
          action_permissions_json: NonNullable<Json>
          agent_id: string
          config_snapshot: NonNullable<Json>
          conversation_rules: NonNullable<Json>
          created_at: string
          created_by: string
          escalation_rules_json: NonNullable<Json>
          forbidden_statements: NonNullable<Json>
          greeting_message: string
          id: string
          is_published: boolean
          knowledge_binding_json: NonNullable<Json>
          notes: string
          prompt_system: string
          required_disclosures: NonNullable<Json>
          status: string
          system_prompt: string
          version: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          action_permissions_json?: NonNullable<Json>
          agent_id: string
          config_snapshot?: NonNullable<Json>
          conversation_rules?: NonNullable<Json>
          created_at?: string
          created_by?: string
          escalation_rules_json?: NonNullable<Json>
          forbidden_statements?: NonNullable<Json>
          greeting_message?: string
          id?: string
          is_published?: boolean
          knowledge_binding_json?: NonNullable<Json>
          notes?: string
          prompt_system?: string
          required_disclosures?: NonNullable<Json>
          status?: string
          system_prompt?: string
          version?: string
          version_number?: number
        }
        Update: {
          action_permissions_json?: NonNullable<Json>
          agent_id?: string
          config_snapshot?: NonNullable<Json>
          conversation_rules?: NonNullable<Json>
          created_at?: string
          created_by?: string
          escalation_rules_json?: NonNullable<Json>
          forbidden_statements?: NonNullable<Json>
          greeting_message?: string
          id?: string
          is_published?: boolean
          knowledge_binding_json?: NonNullable<Json>
          notes?: string
          prompt_system?: string
          required_disclosures?: NonNullable<Json>
          status?: string
          system_prompt?: string
          version?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_versions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agents: {
        Row: {
          active_version_id: string | null
          agency_id: string | null
          agent_type: string
          allow_auto_actions: boolean
          allow_human_handover: boolean
          assigned_user_id: string | null
          config: NonNullable<Json>
          created_at: string
          created_by: string
          deleted_at: string | null
          description: string
          display_name: string
          fallback_message: string
          greeting_message: string
          greeting_text: string
          id: string
          identity_mode: string
          is_active: boolean
          knowledge_mode: string
          language: string
          language_supported: string[]
          lead_sources: string[]
          max_call_duration_seconds: number
          max_turns: number
          name: string
          objective: string
          require_approval_mode: boolean
          slug: string
          status: string
          system_prompt: string
          telephony_provider_id: string | null
          test_only: boolean
          tone_style: string
          updated_at: string
          updated_by: string
          voice_ai_provider_id: string | null
          voice_id: string
        }
        ComputedFields: never
        Insert: {
          active_version_id?: string | null
          agency_id?: string | null
          agent_type?: string
          allow_auto_actions?: boolean
          allow_human_handover?: boolean
          assigned_user_id?: string | null
          config?: NonNullable<Json>
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          description?: string
          display_name?: string
          fallback_message?: string
          greeting_message?: string
          greeting_text?: string
          id?: string
          identity_mode?: string
          is_active?: boolean
          knowledge_mode?: string
          language?: string
          language_supported?: string[]
          lead_sources?: string[]
          max_call_duration_seconds?: number
          max_turns?: number
          name: string
          objective?: string
          require_approval_mode?: boolean
          slug?: string
          status?: string
          system_prompt?: string
          telephony_provider_id?: string | null
          test_only?: boolean
          tone_style?: string
          updated_at?: string
          updated_by?: string
          voice_ai_provider_id?: string | null
          voice_id?: string
        }
        Update: {
          active_version_id?: string | null
          agency_id?: string | null
          agent_type?: string
          allow_auto_actions?: boolean
          allow_human_handover?: boolean
          assigned_user_id?: string | null
          config?: NonNullable<Json>
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          description?: string
          display_name?: string
          fallback_message?: string
          greeting_message?: string
          greeting_text?: string
          id?: string
          identity_mode?: string
          is_active?: boolean
          knowledge_mode?: string
          language?: string
          language_supported?: string[]
          lead_sources?: string[]
          max_call_duration_seconds?: number
          max_turns?: number
          name?: string
          objective?: string
          require_approval_mode?: boolean
          slug?: string
          status?: string
          system_prompt?: string
          telephony_provider_id?: string | null
          test_only?: boolean
          tone_style?: string
          updated_at?: string
          updated_by?: string
          voice_ai_provider_id?: string | null
          voice_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_agents_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_agents_telephony_provider_id_fkey"
            columns: ["telephony_provider_id"]
            isOneToOne: false
            referencedRelation: "ai_provider_configs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_agents_voice_ai_provider_id_fkey"
            columns: ["voice_ai_provider_id"]
            isOneToOne: false
            referencedRelation: "ai_provider_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_audit_logs: {
        Row: {
          action: string
          changed_at: string
          changed_by: string
          id: string
          new_data: Json | null
          old_data: Json | null
          record_id: string
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_at?: string
          changed_by?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id: string
          table_name: string
        }
        Update: {
          action?: string
          changed_at?: string
          changed_by?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string
          table_name?: string
        }
        Relationships: []
      }
      ai_compliance_rules: {
        Row: {
          applies_to: string
          config: NonNullable<Json>
          created_at: string
          description: string
          id: string
          is_active: boolean
          name: string
          rule_json: NonNullable<Json>
          rule_type: string
          severity: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applies_to?: string
          config?: NonNullable<Json>
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name: string
          rule_json?: NonNullable<Json>
          rule_type?: string
          severity?: string
          updated_at?: string
        }
        Update: {
          applies_to?: string
          config?: NonNullable<Json>
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name?: string
          rule_json?: NonNullable<Json>
          rule_type?: string
          severity?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_provider_configs: {
        Row: {
          account_sid_placeholder: string
          api_key_placeholder: string
          auth_type: string
          config: NonNullable<Json>
          created_at: string
          endpoint_url: string
          id: string
          is_default: boolean
          name: string
          production_mode: boolean
          provider_category: string
          provider_code: string
          provider_type: string
          region: string
          sandbox_mode: boolean
          secret_placeholder: string
          status: string
          updated_at: string
          webhook_url_placeholder: string
          websocket_url: string
        }
        ComputedFields: never
        Insert: {
          account_sid_placeholder?: string
          api_key_placeholder?: string
          auth_type?: string
          config?: NonNullable<Json>
          created_at?: string
          endpoint_url?: string
          id?: string
          is_default?: boolean
          name: string
          production_mode?: boolean
          provider_category?: string
          provider_code?: string
          provider_type?: string
          region?: string
          sandbox_mode?: boolean
          secret_placeholder?: string
          status?: string
          updated_at?: string
          webhook_url_placeholder?: string
          websocket_url?: string
        }
        Update: {
          account_sid_placeholder?: string
          api_key_placeholder?: string
          auth_type?: string
          config?: NonNullable<Json>
          created_at?: string
          endpoint_url?: string
          id?: string
          is_default?: boolean
          name?: string
          production_mode?: boolean
          provider_category?: string
          provider_code?: string
          provider_type?: string
          region?: string
          sandbox_mode?: boolean
          secret_placeholder?: string
          status?: string
          updated_at?: string
          webhook_url_placeholder?: string
          websocket_url?: string
        }
        Relationships: []
      }
      ai_voice_action_logs: {
        Row: {
          action_data: NonNullable<Json>
          action_type: string
          ai_agent_id: string | null
          created_at: string
          executed_by: string
          execution_mode: string
          id: string
          payload_json: NonNullable<Json>
          reason: string
          result: string
          result_json: NonNullable<Json>
          session_id: string
          target_id: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action_data?: NonNullable<Json>
          action_type?: string
          ai_agent_id?: string | null
          created_at?: string
          executed_by?: string
          execution_mode?: string
          id?: string
          payload_json?: NonNullable<Json>
          reason?: string
          result?: string
          result_json?: NonNullable<Json>
          session_id: string
          target_id?: string
          target_type?: string
        }
        Update: {
          action_data?: NonNullable<Json>
          action_type?: string
          ai_agent_id?: string | null
          created_at?: string
          executed_by?: string
          execution_mode?: string
          id?: string
          payload_json?: NonNullable<Json>
          reason?: string
          result?: string
          result_json?: NonNullable<Json>
          session_id?: string
          target_id?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_action_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "ai_voice_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_voice_campaigns: {
        Row: {
          agency_id: string | null
          agent_id: string
          campaign_type: string
          config: NonNullable<Json>
          cost_limit_daily: number
          cost_limit_total: number
          created_at: string
          created_by: string
          description: string
          id: string
          max_calls_per_day: number
          name: string
          retry_rules_json: NonNullable<Json>
          schedule_end: string | null
          schedule_start: string | null
          scheduling_rules_json: NonNullable<Json>
          source_filters_json: NonNullable<Json>
          status: string
          target_lead_sources: string[]
          target_scope_json: NonNullable<Json>
          target_statuses: string[]
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agency_id?: string | null
          agent_id: string
          campaign_type?: string
          config?: NonNullable<Json>
          cost_limit_daily?: number
          cost_limit_total?: number
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          max_calls_per_day?: number
          name: string
          retry_rules_json?: NonNullable<Json>
          schedule_end?: string | null
          schedule_start?: string | null
          scheduling_rules_json?: NonNullable<Json>
          source_filters_json?: NonNullable<Json>
          status?: string
          target_lead_sources?: string[]
          target_scope_json?: NonNullable<Json>
          target_statuses?: string[]
          timezone?: string
          updated_at?: string
        }
        Update: {
          agency_id?: string | null
          agent_id?: string
          campaign_type?: string
          config?: NonNullable<Json>
          cost_limit_daily?: number
          cost_limit_total?: number
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          max_calls_per_day?: number
          name?: string
          retry_rules_json?: NonNullable<Json>
          schedule_end?: string | null
          schedule_start?: string | null
          scheduling_rules_json?: NonNullable<Json>
          source_filters_json?: NonNullable<Json>
          status?: string
          target_lead_sources?: string[]
          target_scope_json?: NonNullable<Json>
          target_statuses?: string[]
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_campaigns_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_campaigns_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_voice_cost_logs: {
        Row: {
          agent_id: string | null
          amount: number
          cost_type: string
          created_at: string
          currency: string
          description: string
          id: string
          logged_at: string
          provider_id: string | null
          provider_name: string
          session_id: string | null
          total_cost: number
          unit_price: number
          units: number
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          amount?: number
          cost_type?: string
          created_at?: string
          currency?: string
          description?: string
          id?: string
          logged_at?: string
          provider_id?: string | null
          provider_name?: string
          session_id?: string | null
          total_cost?: number
          unit_price?: number
          units?: number
        }
        Update: {
          agent_id?: string | null
          amount?: number
          cost_type?: string
          created_at?: string
          currency?: string
          description?: string
          id?: string
          logged_at?: string
          provider_id?: string | null
          provider_name?: string
          session_id?: string | null
          total_cost?: number
          unit_price?: number
          units?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_cost_logs_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_cost_logs_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "ai_provider_configs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_cost_logs_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "ai_voice_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_voice_escalations: {
        Row: {
          agent_id: string
          assigned_employee_id: string | null
          assigned_to_role: string
          assigned_to_user_id: string | null
          created_at: string
          due_at: string | null
          escalation_type: string
          id: string
          lead_id: string | null
          priority: string
          reason: string
          resolution_notes: string
          resolved_at: string | null
          session_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          assigned_employee_id?: string | null
          assigned_to_role?: string
          assigned_to_user_id?: string | null
          created_at?: string
          due_at?: string | null
          escalation_type?: string
          id?: string
          lead_id?: string | null
          priority?: string
          reason?: string
          resolution_notes?: string
          resolved_at?: string | null
          session_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          agent_id?: string
          assigned_employee_id?: string | null
          assigned_to_role?: string
          assigned_to_user_id?: string | null
          created_at?: string
          due_at?: string | null
          escalation_type?: string
          id?: string
          lead_id?: string | null
          priority?: string
          reason?: string
          resolution_notes?: string
          resolved_at?: string | null
          session_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_escalations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_escalations_assigned_employee_id_fkey"
            columns: ["assigned_employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_escalations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_escalations_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "ai_voice_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_voice_knowledge_items: {
        Row: {
          agent_id: string | null
          approval_status: string
          approved_for_live_calls: boolean
          category: string
          content: string
          content_type: string
          created_at: string
          id: string
          is_active: boolean
          language: string
          owner_id: string
          risk_class: string
          scope_type: string
          tags: string[]
          title: string
          updated_at: string
          valid_from: string | null
          valid_until: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          approval_status?: string
          approved_for_live_calls?: boolean
          category?: string
          content?: string
          content_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          language?: string
          owner_id?: string
          risk_class?: string
          scope_type?: string
          tags?: string[]
          title: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
          version?: number
        }
        Update: {
          agent_id?: string | null
          approval_status?: string
          approved_for_live_calls?: boolean
          category?: string
          content?: string
          content_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          language?: string
          owner_id?: string
          risk_class?: string
          scope_type?: string
          tags?: string[]
          title?: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_knowledge_items_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_voice_numbers: {
        Row: {
          agency_id: string | null
          agent_id: string | null
          country: string
          created_at: string
          direction: string
          display_name: string
          id: string
          label: string
          number_type: string
          phone_number: string
          provider_id: string | null
          provider_number_id: string
          region: string
          routing_rules_json: NonNullable<Json>
          status: string
          supports_inbound: boolean
          supports_outbound: boolean
          supports_recording: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agency_id?: string | null
          agent_id?: string | null
          country?: string
          created_at?: string
          direction?: string
          display_name?: string
          id?: string
          label?: string
          number_type?: string
          phone_number: string
          provider_id?: string | null
          provider_number_id?: string
          region?: string
          routing_rules_json?: NonNullable<Json>
          status?: string
          supports_inbound?: boolean
          supports_outbound?: boolean
          supports_recording?: boolean
          updated_at?: string
        }
        Update: {
          agency_id?: string | null
          agent_id?: string | null
          country?: string
          created_at?: string
          direction?: string
          display_name?: string
          id?: string
          label?: string
          number_type?: string
          phone_number?: string
          provider_id?: string | null
          provider_number_id?: string
          region?: string
          routing_rules_json?: NonNullable<Json>
          status?: string
          supports_inbound?: boolean
          supports_outbound?: boolean
          supports_recording?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_numbers_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_numbers_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_numbers_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "ai_provider_configs"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_voice_sessions: {
        Row: {
          agency_id: string | null
          agent_id: string
          assigned_user_id: string | null
          campaign_id: string | null
          candidate_id: string | null
          cost_ai: number
          cost_telephony: number
          cost_total: number
          created_at: string
          direction: string
          duration_seconds: number
          ended_at: string | null
          escalation_status: string
          id: string
          is_test: boolean
          lead_id: string | null
          metadata: NonNullable<Json>
          number_id: string | null
          outcome: string
          phone_number_from: string
          phone_number_to: string
          provider_call_id: string
          provider_id: string | null
          recording_url: string
          result_reason: string
          result_type: string
          sentiment: string
          session_uid: string
          started_at: string | null
          status: string
          summary: string
          summary_status: string
          transcript_status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agency_id?: string | null
          agent_id: string
          assigned_user_id?: string | null
          campaign_id?: string | null
          candidate_id?: string | null
          cost_ai?: number
          cost_telephony?: number
          cost_total?: number
          created_at?: string
          direction?: string
          duration_seconds?: number
          ended_at?: string | null
          escalation_status?: string
          id?: string
          is_test?: boolean
          lead_id?: string | null
          metadata?: NonNullable<Json>
          number_id?: string | null
          outcome?: string
          phone_number_from?: string
          phone_number_to?: string
          provider_call_id?: string
          provider_id?: string | null
          recording_url?: string
          result_reason?: string
          result_type?: string
          sentiment?: string
          session_uid?: string
          started_at?: string | null
          status?: string
          summary?: string
          summary_status?: string
          transcript_status?: string
          updated_at?: string
        }
        Update: {
          agency_id?: string | null
          agent_id?: string
          assigned_user_id?: string | null
          campaign_id?: string | null
          candidate_id?: string | null
          cost_ai?: number
          cost_telephony?: number
          cost_total?: number
          created_at?: string
          direction?: string
          duration_seconds?: number
          ended_at?: string | null
          escalation_status?: string
          id?: string
          is_test?: boolean
          lead_id?: string | null
          metadata?: NonNullable<Json>
          number_id?: string | null
          outcome?: string
          phone_number_from?: string
          phone_number_to?: string
          provider_call_id?: string
          provider_id?: string | null
          recording_url?: string
          result_reason?: string
          result_type?: string
          sentiment?: string
          session_uid?: string
          started_at?: string | null
          status?: string
          summary?: string
          summary_status?: string
          transcript_status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_sessions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_sessions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ai_voice_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_sessions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_sessions_number_id_fkey"
            columns: ["number_id"]
            isOneToOne: false
            referencedRelation: "ai_voice_numbers"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_voice_test_runs: {
        Row: {
          actual_result_json: NonNullable<Json>
          agent_id: string
          created_at: string
          duration_ms: number
          expected_result_json: NonNullable<Json>
          id: string
          notes: string
          pass_fail_status: string
          result: NonNullable<Json>
          run_by: string
          scenario_config: NonNullable<Json>
          scenario_name: string
          status: string
          target_id: string
          test_mode: string
          test_name: string
          test_target_type: string
          version_id: string | null
        }
        ComputedFields: never
        Insert: {
          actual_result_json?: NonNullable<Json>
          agent_id: string
          created_at?: string
          duration_ms?: number
          expected_result_json?: NonNullable<Json>
          id?: string
          notes?: string
          pass_fail_status?: string
          result?: NonNullable<Json>
          run_by?: string
          scenario_config?: NonNullable<Json>
          scenario_name?: string
          status?: string
          target_id?: string
          test_mode?: string
          test_name?: string
          test_target_type?: string
          version_id?: string | null
        }
        Update: {
          actual_result_json?: NonNullable<Json>
          agent_id?: string
          created_at?: string
          duration_ms?: number
          expected_result_json?: NonNullable<Json>
          id?: string
          notes?: string
          pass_fail_status?: string
          result?: NonNullable<Json>
          run_by?: string
          scenario_config?: NonNullable<Json>
          scenario_name?: string
          status?: string
          target_id?: string
          test_mode?: string
          test_name?: string
          test_target_type?: string
          version_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_test_runs_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_voice_test_runs_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "ai_agent_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_voice_turns: {
        Row: {
          action_executed_json: NonNullable<Json>
          action_suggested_json: NonNullable<Json>
          audio_url: string
          confidence: number
          created_at: string
          duration_ms: number
          id: string
          interpreted_intent: string
          latency_ms: number
          metadata: NonNullable<Json>
          role: string
          session_id: string
          speaker: string
          transcript: string
          turn_index: number
        }
        ComputedFields: never
        Insert: {
          action_executed_json?: NonNullable<Json>
          action_suggested_json?: NonNullable<Json>
          audio_url?: string
          confidence?: number
          created_at?: string
          duration_ms?: number
          id?: string
          interpreted_intent?: string
          latency_ms?: number
          metadata?: NonNullable<Json>
          role?: string
          session_id: string
          speaker?: string
          transcript?: string
          turn_index?: number
        }
        Update: {
          action_executed_json?: NonNullable<Json>
          action_suggested_json?: NonNullable<Json>
          audio_url?: string
          confidence?: number
          created_at?: string
          duration_ms?: number
          id?: string
          interpreted_intent?: string
          latency_ms?: number
          metadata?: NonNullable<Json>
          role?: string
          session_id?: string
          speaker?: string
          transcript?: string
          turn_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_voice_turns_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "ai_voice_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      applications: {
        Row: {
          address: string
          agency_id: string | null
          attachment_paths: NonNullable<Json>
          birth_date: string
          city: string
          consent_email_contract: boolean
          consent_privacy: boolean
          country: string
          created_at: string
          custom_fields: NonNullable<Json>
          cv_path: string | null
          email: string
          first_name: string
          id: string
          ip_address: string | null
          last_name: string
          lead_id: string | null
          motivation_letter_path: string | null
          phone: string
          salutation: string
          source: string
          status: string
          updated_at: string
          user_agent: string | null
          zip: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          agency_id?: string | null
          attachment_paths?: NonNullable<Json>
          birth_date?: string
          city?: string
          consent_email_contract?: boolean
          consent_privacy?: boolean
          country?: string
          created_at?: string
          custom_fields?: NonNullable<Json>
          cv_path?: string | null
          email?: string
          first_name?: string
          id?: string
          ip_address?: string | null
          last_name?: string
          lead_id?: string | null
          motivation_letter_path?: string | null
          phone?: string
          salutation?: string
          source?: string
          status?: string
          updated_at?: string
          user_agent?: string | null
          zip?: string
        }
        Update: {
          address?: string
          agency_id?: string | null
          attachment_paths?: NonNullable<Json>
          birth_date?: string
          city?: string
          consent_email_contract?: boolean
          consent_privacy?: boolean
          country?: string
          created_at?: string
          custom_fields?: NonNullable<Json>
          cv_path?: string | null
          email?: string
          first_name?: string
          id?: string
          ip_address?: string | null
          last_name?: string
          lead_id?: string | null
          motivation_letter_path?: string | null
          phone?: string
          salutation?: string
          source?: string
          status?: string
          updated_at?: string
          user_agent?: string | null
          zip?: string
        }
        Relationships: []
      }
      appointment_suggestions: {
        Row: {
          appointment_title: string | null
          appointment_type: string
          created_at: string
          created_by_name: string | null
          created_by_user_id: string | null
          duration: number
          id: string
          insights_request_id: string | null
          lead_id: string
          notes: string | null
          purpose: string
          responded_at: string | null
          response_note: string | null
          source: string
          status: string
          suggested_date: string
          suggested_time: string
        }
        ComputedFields: never
        Insert: {
          appointment_title?: string | null
          appointment_type?: string
          created_at?: string
          created_by_name?: string | null
          created_by_user_id?: string | null
          duration?: number
          id?: string
          insights_request_id?: string | null
          lead_id: string
          notes?: string | null
          purpose?: string
          responded_at?: string | null
          response_note?: string | null
          source?: string
          status?: string
          suggested_date: string
          suggested_time: string
        }
        Update: {
          appointment_title?: string | null
          appointment_type?: string
          created_at?: string
          created_by_name?: string | null
          created_by_user_id?: string | null
          duration?: number
          id?: string
          insights_request_id?: string | null
          lead_id?: string
          notes?: string | null
          purpose?: string
          responded_at?: string | null
          response_note?: string | null
          source?: string
          status?: string
          suggested_date?: string
          suggested_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_suggestions_insights_request_id_fkey"
            columns: ["insights_request_id"]
            isOneToOne: false
            referencedRelation: "insights_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          created_at: string
          created_by: string
          date: string
          duration: number
          id: string
          lead_id: string
          meeting_link: string | null
          notes: string
          status: string
          time: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          created_by: string
          date: string
          duration?: number
          id: string
          lead_id: string
          meeting_link?: string | null
          notes?: string
          status?: string
          time: string
          title: string
          type?: string
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          created_by?: string
          date?: string
          duration?: number
          id?: string
          lead_id?: string
          meeting_link?: string | null
          notes?: string
          status?: string
          time?: string
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_catalog_versions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          label: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          label: string
          notes?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          label?: string
          notes?: string | null
        }
        Relationships: []
      }
      assessment_questions: {
        Row: {
          active: boolean
          answer_type: string
          area: string | null
          id: string
          is_required: boolean
          is_warning: boolean
          question: string
          sort_order: number
          step: number
          text_0: string | null
          text_3: string | null
          text_5: string | null
          version_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          answer_type: string
          area?: string | null
          id?: string
          is_required?: boolean
          is_warning?: boolean
          question: string
          sort_order?: number
          step: number
          text_0?: string | null
          text_3?: string | null
          text_5?: string | null
          version_id: string
        }
        Update: {
          active?: boolean
          answer_type?: string
          area?: string | null
          id?: string
          is_required?: boolean
          is_warning?: boolean
          question?: string
          sort_order?: number
          step?: number
          text_0?: string | null
          text_3?: string | null
          text_5?: string | null
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_questions_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "assessment_catalog_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_results: {
        Row: {
          behavioral_hierarchy: Json | null
          completed_at: string
          created_at: string
          disc_scores: NonNullable<Json>
          disc_scores_adapted: Json | null
          dominant_disc_type: string
          driving_forces_scores: Json | null
          id: string
          lead_id: string
          match_result: NonNullable<Json>
          motivator_scores: NonNullable<Json>
          norm_reference: Json | null
          personality_avatar: string
          personality_meaning: string
          personality_risks_extended: NonNullable<Json>
          personality_strengths_extended: NonNullable<Json>
          personality_summary: string
          personality_title: string
          personality_type_combination: string
          raw_ai_response: Json | null
          recommendation: string
          report_sections: NonNullable<Json>
          scores: NonNullable<Json>
          summary: NonNullable<Json>
          top_motivators: NonNullable<Json>
          wizard_answers: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          behavioral_hierarchy?: Json | null
          completed_at?: string
          created_at?: string
          disc_scores?: NonNullable<Json>
          disc_scores_adapted?: Json | null
          dominant_disc_type?: string
          driving_forces_scores?: Json | null
          id?: string
          lead_id: string
          match_result?: NonNullable<Json>
          motivator_scores?: NonNullable<Json>
          norm_reference?: Json | null
          personality_avatar?: string
          personality_meaning?: string
          personality_risks_extended?: NonNullable<Json>
          personality_strengths_extended?: NonNullable<Json>
          personality_summary?: string
          personality_title?: string
          personality_type_combination?: string
          raw_ai_response?: Json | null
          recommendation?: string
          report_sections?: NonNullable<Json>
          scores?: NonNullable<Json>
          summary?: NonNullable<Json>
          top_motivators?: NonNullable<Json>
          wizard_answers?: NonNullable<Json>
        }
        Update: {
          behavioral_hierarchy?: Json | null
          completed_at?: string
          created_at?: string
          disc_scores?: NonNullable<Json>
          disc_scores_adapted?: Json | null
          dominant_disc_type?: string
          driving_forces_scores?: Json | null
          id?: string
          lead_id?: string
          match_result?: NonNullable<Json>
          motivator_scores?: NonNullable<Json>
          norm_reference?: Json | null
          personality_avatar?: string
          personality_meaning?: string
          personality_risks_extended?: NonNullable<Json>
          personality_strengths_extended?: NonNullable<Json>
          personality_summary?: string
          personality_title?: string
          personality_type_combination?: string
          raw_ai_response?: Json | null
          recommendation?: string
          report_sections?: NonNullable<Json>
          scores?: NonNullable<Json>
          summary?: NonNullable<Json>
          top_motivators?: NonNullable<Json>
          wizard_answers?: NonNullable<Json>
        }
        Relationships: []
      }
      assessment_thresholds: {
        Row: {
          a_min_percent: number
          a_requires_no_warning: boolean
          c_below_percent: number
          c_required_zero_count: number
          id: string
          step: number
          version_id: string
        }
        ComputedFields: never
        Insert: {
          a_min_percent?: number
          a_requires_no_warning?: boolean
          c_below_percent?: number
          c_required_zero_count?: number
          id?: string
          step: number
          version_id: string
        }
        Update: {
          a_min_percent?: number
          a_requires_no_warning?: boolean
          c_below_percent?: number
          c_required_zero_count?: number
          id?: string
          step?: number
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_thresholds_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "assessment_catalog_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      career_plans: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          levels: NonNullable<Json>
          position: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          levels?: NonNullable<Json>
          position: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          levels?: NonNullable<Json>
          position?: string
          updated_at?: string
        }
        Relationships: []
      }
      contract_attachments: {
        Row: {
          contract_id: string
          created_at: string
          document_id: string | null
          id: string
          mime_type: string | null
          name: string
          size_bytes: number | null
          sort_order: number
          source: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          contract_id: string
          created_at?: string
          document_id?: string | null
          id?: string
          mime_type?: string | null
          name: string
          size_bytes?: number | null
          sort_order?: number
          source?: string
          storage_path: string
        }
        Update: {
          contract_id?: string
          created_at?: string
          document_id?: string | null
          id?: string
          mime_type?: string | null
          name?: string
          size_bytes?: number | null
          sort_order?: number
          source?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_attachments_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_audit_log: {
        Row: {
          action: string
          changed_by: string | null
          changed_by_name: string | null
          created_at: string
          entity_id: string
          entity_type: string
          field: string | null
          id: string
          new_value: Json | null
          old_value: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_by?: string | null
          changed_by_name?: string | null
          created_at?: string
          entity_id: string
          entity_type: string
          field?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Update: {
          action?: string
          changed_by?: string | null
          changed_by_name?: string | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          field?: string | null
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Relationships: []
      }
      contract_categories: {
        Row: {
          code: string
          created_at: string
          is_active: boolean
          is_attachment: boolean
          label_de: string
          label_fr: string | null
          label_it: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          is_active?: boolean
          is_attachment?: boolean
          label_de: string
          label_fr?: string | null
          label_it?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          is_active?: boolean
          is_attachment?: boolean
          label_de?: string
          label_fr?: string | null
          label_it?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      contract_change_log: {
        Row: {
          action: string
          changed_by: string | null
          changed_by_name: string | null
          contract_id: string
          created_at: string
          field: string
          id: string
          new_value: Json | null
          old_value: Json | null
        }
        ComputedFields: never
        Insert: {
          action?: string
          changed_by?: string | null
          changed_by_name?: string | null
          contract_id: string
          created_at?: string
          field: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Update: {
          action?: string
          changed_by?: string | null
          changed_by_name?: string | null
          contract_id?: string
          created_at?: string
          field?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_change_log_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_counters: {
        Row: {
          last_no: number
          year: number
        }
        ComputedFields: never
        Insert: {
          last_no?: number
          year: number
        }
        Update: {
          last_no?: number
          year?: number
        }
        Relationships: []
      }
      contract_document_versions: {
        Row: {
          change_note: string | null
          created_at: string
          created_by: string | null
          document_id: string
          id: string
          original_storage_path: string | null
          snapshot: NonNullable<Json>
          template_storage_path: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          change_note?: string | null
          created_at?: string
          created_by?: string | null
          document_id: string
          id?: string
          original_storage_path?: string | null
          snapshot: NonNullable<Json>
          template_storage_path?: string | null
          version: number
        }
        Update: {
          change_note?: string | null
          created_at?: string
          created_by?: string | null
          document_id?: string
          id?: string
          original_storage_path?: string | null
          snapshot?: NonNullable<Json>
          template_storage_path?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "contract_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_documents: {
        Row: {
          area: string | null
          category_code: string | null
          created_at: string
          created_by: string | null
          doc_type: string
          id: string
          is_careerplan_relevant: boolean
          is_leadership_relevant: boolean
          is_mandatory_attachment: boolean
          is_optional_attachment: boolean
          kind_code: string | null
          language: string
          name: string
          notes: string | null
          original_filename: string | null
          original_mime_type: string | null
          original_size_bytes: number | null
          original_storage_path: string | null
          status: string
          target_group_code: string | null
          template_filename: string | null
          template_mime_type: string | null
          template_size_bytes: number | null
          template_storage_path: string | null
          updated_at: string
          updated_by: string | null
          valid_from: string | null
          valid_to: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          category_code?: string | null
          created_at?: string
          created_by?: string | null
          doc_type?: string
          id?: string
          is_careerplan_relevant?: boolean
          is_leadership_relevant?: boolean
          is_mandatory_attachment?: boolean
          is_optional_attachment?: boolean
          kind_code?: string | null
          language?: string
          name: string
          notes?: string | null
          original_filename?: string | null
          original_mime_type?: string | null
          original_size_bytes?: number | null
          original_storage_path?: string | null
          status?: string
          target_group_code?: string | null
          template_filename?: string | null
          template_mime_type?: string | null
          template_size_bytes?: number | null
          template_storage_path?: string | null
          updated_at?: string
          updated_by?: string | null
          valid_from?: string | null
          valid_to?: string | null
          version?: number
        }
        Update: {
          area?: string | null
          category_code?: string | null
          created_at?: string
          created_by?: string | null
          doc_type?: string
          id?: string
          is_careerplan_relevant?: boolean
          is_leadership_relevant?: boolean
          is_mandatory_attachment?: boolean
          is_optional_attachment?: boolean
          kind_code?: string | null
          language?: string
          name?: string
          notes?: string | null
          original_filename?: string | null
          original_mime_type?: string | null
          original_size_bytes?: number | null
          original_storage_path?: string | null
          status?: string
          target_group_code?: string | null
          template_filename?: string | null
          template_mime_type?: string | null
          template_size_bytes?: number | null
          template_storage_path?: string | null
          updated_at?: string
          updated_by?: string | null
          valid_from?: string | null
          valid_to?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_documents_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "contract_categories"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contract_documents_kind_code_fkey"
            columns: ["kind_code"]
            isOneToOne: false
            referencedRelation: "contract_kinds"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contract_documents_target_group_code_fkey"
            columns: ["target_group_code"]
            isOneToOne: false
            referencedRelation: "contract_target_groups"
            referencedColumns: ["code"]
          },
        ]
      }
      contract_kinds: {
        Row: {
          code: string
          created_at: string
          is_active: boolean
          label_de: string
          label_fr: string | null
          label_it: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          is_active?: boolean
          label_de: string
          label_fr?: string | null
          label_it?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          is_active?: boolean
          label_de?: string
          label_fr?: string | null
          label_it?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      contract_letterhead: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_default_for_language: boolean
          language: string | null
          mime_type: string | null
          name: string
          storage_path: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_default_for_language?: boolean
          language?: string | null
          mime_type?: string | null
          name?: string
          storage_path: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_default_for_language?: boolean
          language?: string | null
          mime_type?: string | null
          name?: string
          storage_path?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      contract_permissions: {
        Row: {
          can_archive: boolean
          can_edit: boolean
          can_finalize: boolean
          can_generate: boolean
          can_manage_attachments: boolean
          can_manage_letterhead: boolean
          can_manage_placeholders: boolean
          can_manage_sets: boolean
          can_manage_templates: boolean
          can_send: boolean
          can_view: boolean
          can_view_audit_log: boolean
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_archive?: boolean
          can_edit?: boolean
          can_finalize?: boolean
          can_generate?: boolean
          can_manage_attachments?: boolean
          can_manage_letterhead?: boolean
          can_manage_placeholders?: boolean
          can_manage_sets?: boolean
          can_manage_templates?: boolean
          can_send?: boolean
          can_view?: boolean
          can_view_audit_log?: boolean
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          can_archive?: boolean
          can_edit?: boolean
          can_finalize?: boolean
          can_generate?: boolean
          can_manage_attachments?: boolean
          can_manage_letterhead?: boolean
          can_manage_placeholders?: boolean
          can_manage_sets?: boolean
          can_manage_templates?: boolean
          can_send?: boolean
          can_view?: boolean
          can_view_audit_log?: boolean
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contract_set_items: {
        Row: {
          category_code: string
          created_at: string
          id: string
          is_mandatory: boolean
          notes: string | null
          role: string
          set_id: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          category_code: string
          created_at?: string
          id?: string
          is_mandatory?: boolean
          notes?: string | null
          role: string
          set_id: string
          sort_order?: number
        }
        Update: {
          category_code?: string
          created_at?: string
          id?: string
          is_mandatory?: boolean
          notes?: string | null
          role?: string
          set_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_set_items_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "contract_categories"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contract_set_items_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "contract_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_set_rules: {
        Row: {
          actions: NonNullable<Json>
          code: string
          conditions: NonNullable<Json>
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          actions?: NonNullable<Json>
          code: string
          conditions?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          actions?: NonNullable<Json>
          code?: string
          conditions?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      contract_set_versions: {
        Row: {
          change_note: string | null
          created_at: string
          created_by: string | null
          id: string
          set_id: string
          snapshot: NonNullable<Json>
          version: number
        }
        ComputedFields: never
        Insert: {
          change_note?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          set_id: string
          snapshot: NonNullable<Json>
          version: number
        }
        Update: {
          change_note?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          set_id?: string
          snapshot?: NonNullable<Json>
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_set_versions_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "contract_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_sets: {
        Row: {
          area: string | null
          code: string
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          kind_code: string | null
          language: string
          letterhead_id: string | null
          name: string
          position_codes: string[]
          sort_order: number
          target_group_code: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          kind_code?: string | null
          language?: string
          letterhead_id?: string | null
          name: string
          position_codes?: string[]
          sort_order?: number
          target_group_code?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          area?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          kind_code?: string | null
          language?: string
          letterhead_id?: string | null
          name?: string
          position_codes?: string[]
          sort_order?: number
          target_group_code?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contract_sets_kind_code_fkey"
            columns: ["kind_code"]
            isOneToOne: false
            referencedRelation: "contract_kinds"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contract_sets_letterhead_id_fkey"
            columns: ["letterhead_id"]
            isOneToOne: false
            referencedRelation: "contract_letterhead"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_sets_target_group_code_fkey"
            columns: ["target_group_code"]
            isOneToOne: false
            referencedRelation: "contract_target_groups"
            referencedColumns: ["code"]
          },
        ]
      }
      contract_target_groups: {
        Row: {
          code: string
          created_at: string
          is_active: boolean
          label_de: string
          label_fr: string | null
          label_it: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          is_active?: boolean
          label_de: string
          label_fr?: string | null
          label_it?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          is_active?: boolean
          label_de?: string
          label_fr?: string | null
          label_it?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      contract_template_attachment_versions: {
        Row: {
          attachment_id: string
          change_note: string | null
          created_at: string
          created_by: string | null
          id: string
          snapshot: NonNullable<Json>
          storage_path: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          attachment_id: string
          change_note?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          snapshot: NonNullable<Json>
          storage_path?: string | null
          version: number
        }
        Update: {
          attachment_id?: string
          change_note?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          snapshot?: NonNullable<Json>
          storage_path?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_template_attachment_versions_attachment_id_fkey"
            columns: ["attachment_id"]
            isOneToOne: false
            referencedRelation: "contract_template_attachments"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_template_attachments: {
        Row: {
          created_at: string
          id: string
          mime_type: string | null
          name: string
          size_bytes: number | null
          storage_path: string
          template_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mime_type?: string | null
          name: string
          size_bytes?: number | null
          storage_path: string
          template_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mime_type?: string | null
          name?: string
          size_bytes?: number | null
          storage_path?: string
          template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contract_template_attachments_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contract_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_template_versions: {
        Row: {
          body_html: string
          created_at: string
          created_by: string | null
          id: string
          snapshot: NonNullable<Json>
          template_id: string
          title: string
          version: number
        }
        ComputedFields: never
        Insert: {
          body_html: string
          created_at?: string
          created_by?: string | null
          id?: string
          snapshot?: NonNullable<Json>
          template_id: string
          title: string
          version: number
        }
        Update: {
          body_html?: string
          created_at?: string
          created_by?: string | null
          id?: string
          snapshot?: NonNullable<Json>
          template_id?: string
          title?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_template_versions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contract_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      contract_templates: {
        Row: {
          area: string
          body_html: string
          careerplan_level: string | null
          careerplan_linked: boolean
          category_code: string | null
          contract_type: string
          created_at: string
          created_by: string | null
          doc_kind: string
          docx_storage_path: string | null
          id: string
          kind_code: string | null
          language: string
          languages_supported: string[]
          letterhead_mode: string
          level: string | null
          position: string | null
          source_document_id: string | null
          status: string
          target_group_code: string | null
          title: string
          updated_at: string
          updated_by: string | null
          version: number
        }
        ComputedFields: never
        Insert: {
          area: string
          body_html?: string
          careerplan_level?: string | null
          careerplan_linked?: boolean
          category_code?: string | null
          contract_type: string
          created_at?: string
          created_by?: string | null
          doc_kind?: string
          docx_storage_path?: string | null
          id?: string
          kind_code?: string | null
          language?: string
          languages_supported?: string[]
          letterhead_mode?: string
          level?: string | null
          position?: string | null
          source_document_id?: string | null
          status?: string
          target_group_code?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          area?: string
          body_html?: string
          careerplan_level?: string | null
          careerplan_linked?: boolean
          category_code?: string | null
          contract_type?: string
          created_at?: string
          created_by?: string | null
          doc_kind?: string
          docx_storage_path?: string | null
          id?: string
          kind_code?: string | null
          language?: string
          languages_supported?: string[]
          letterhead_mode?: string
          level?: string | null
          position?: string | null
          source_document_id?: string | null
          status?: string
          target_group_code?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_templates_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "contract_categories"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contract_templates_kind_code_fkey"
            columns: ["kind_code"]
            isOneToOne: false
            referencedRelation: "contract_kinds"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contract_templates_source_document_id_fkey"
            columns: ["source_document_id"]
            isOneToOne: false
            referencedRelation: "contract_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contract_templates_target_group_code_fkey"
            columns: ["target_group_code"]
            isOneToOne: false
            referencedRelation: "contract_target_groups"
            referencedColumns: ["code"]
          },
        ]
      }
      contract_versions: {
        Row: {
          body_html: string
          contract_id: string
          created_at: string
          created_by: string | null
          id: string
          pdf_path: string | null
          snapshot: NonNullable<Json>
          version: number
        }
        ComputedFields: never
        Insert: {
          body_html: string
          contract_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          pdf_path?: string | null
          snapshot?: NonNullable<Json>
          version: number
        }
        Update: {
          body_html?: string
          contract_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          pdf_path?: string | null
          snapshot?: NonNullable<Json>
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "contract_versions_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          agency_name: string | null
          archived_at: string | null
          area: string
          body_html: string
          candidate_lead_id: string | null
          careerplan_level: string | null
          category_code: string | null
          commission_model: string | null
          contract_number: string | null
          created_at: string
          created_by: string | null
          current_version: number
          docx_path: string | null
          employee_id: string | null
          finalized_at: string | null
          id: string
          internal_notes: string | null
          kind_code: string | null
          language: string
          letterhead_id: string | null
          letterhead_mode: string | null
          level: string | null
          location: string | null
          manager_name: string | null
          merged_pdf_path: string | null
          notice_period: string | null
          pdf_path: string | null
          placeholder_overrides: NonNullable<Json>
          position: string | null
          probation_period: string | null
          salary: string | null
          sent_at: string | null
          set_id: string | null
          signature_provider: string | null
          signed_at: string | null
          start_date: string | null
          status: string
          target_group_code: string | null
          template_id: string | null
          template_version: number | null
          thirteenth_salary: boolean | null
          updated_at: string
          workload: string | null
        }
        ComputedFields: never
        Insert: {
          agency_name?: string | null
          archived_at?: string | null
          area: string
          body_html?: string
          candidate_lead_id?: string | null
          careerplan_level?: string | null
          category_code?: string | null
          commission_model?: string | null
          contract_number?: string | null
          created_at?: string
          created_by?: string | null
          current_version?: number
          docx_path?: string | null
          employee_id?: string | null
          finalized_at?: string | null
          id?: string
          internal_notes?: string | null
          kind_code?: string | null
          language?: string
          letterhead_id?: string | null
          letterhead_mode?: string | null
          level?: string | null
          location?: string | null
          manager_name?: string | null
          merged_pdf_path?: string | null
          notice_period?: string | null
          pdf_path?: string | null
          placeholder_overrides?: NonNullable<Json>
          position?: string | null
          probation_period?: string | null
          salary?: string | null
          sent_at?: string | null
          set_id?: string | null
          signature_provider?: string | null
          signed_at?: string | null
          start_date?: string | null
          status?: string
          target_group_code?: string | null
          template_id?: string | null
          template_version?: number | null
          thirteenth_salary?: boolean | null
          updated_at?: string
          workload?: string | null
        }
        Update: {
          agency_name?: string | null
          archived_at?: string | null
          area?: string
          body_html?: string
          candidate_lead_id?: string | null
          careerplan_level?: string | null
          category_code?: string | null
          commission_model?: string | null
          contract_number?: string | null
          created_at?: string
          created_by?: string | null
          current_version?: number
          docx_path?: string | null
          employee_id?: string | null
          finalized_at?: string | null
          id?: string
          internal_notes?: string | null
          kind_code?: string | null
          language?: string
          letterhead_id?: string | null
          letterhead_mode?: string | null
          level?: string | null
          location?: string | null
          manager_name?: string | null
          merged_pdf_path?: string | null
          notice_period?: string | null
          pdf_path?: string | null
          placeholder_overrides?: NonNullable<Json>
          position?: string | null
          probation_period?: string | null
          salary?: string | null
          sent_at?: string | null
          set_id?: string | null
          signature_provider?: string | null
          signed_at?: string | null
          start_date?: string | null
          status?: string
          target_group_code?: string | null
          template_id?: string | null
          template_version?: number | null
          thirteenth_salary?: boolean | null
          updated_at?: string
          workload?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contracts_candidate_lead_id_fkey"
            columns: ["candidate_lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "contract_categories"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contracts_kind_code_fkey"
            columns: ["kind_code"]
            isOneToOne: false
            referencedRelation: "contract_kinds"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contracts_letterhead_id_fkey"
            columns: ["letterhead_id"]
            isOneToOne: false
            referencedRelation: "contract_letterhead"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "contract_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_target_group_code_fkey"
            columns: ["target_group_code"]
            isOneToOne: false
            referencedRelation: "contract_target_groups"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contracts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "contract_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      disc_results: {
        Row: {
          answers: NonNullable<Json>
          completed_at: string
          dominant_type: string
          id: string
          lead_id: string
          scores: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          completed_at?: string
          dominant_type: string
          id: string
          lead_id: string
          scores?: NonNullable<Json>
        }
        Update: {
          answers?: NonNullable<Json>
          completed_at?: string
          dominant_type?: string
          id?: string
          lead_id?: string
          scores?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "disc_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      document_requests: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          kind: string
          lead_id: string
          reminder_sent_at: string | null
          sent_at: string
          sent_via: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          kind?: string
          lead_id: string
          reminder_sent_at?: string | null
          sent_at?: string
          sent_via?: string
          status?: string
          token?: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          kind?: string
          lead_id?: string
          reminder_sent_at?: string | null
          sent_at?: string
          sent_via?: string
          status?: string
          token?: string
        }
        Relationships: []
      }
      document_uploads: {
        Row: {
          file_name: string
          file_path: string
          file_size: number
          file_type: string
          id: string
          lead_id: string
          request_id: string | null
          uploaded_at: string
        }
        ComputedFields: never
        Insert: {
          file_name: string
          file_path: string
          file_size?: number
          file_type?: string
          id?: string
          lead_id: string
          request_id?: string | null
          uploaded_at?: string
        }
        Update: {
          file_name?: string
          file_path?: string
          file_size?: number
          file_type?: string
          id?: string
          lead_id?: string
          request_id?: string | null
          uploaded_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_uploads_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "document_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      email_automation_rules: {
        Row: {
          created_at: string
          delay_minutes: number
          description: string
          id: string
          is_active: boolean
          name: string
          recipient_type: string
          template_id: string | null
          trigger_config: NonNullable<Json>
          trigger_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delay_minutes?: number
          description?: string
          id?: string
          is_active?: boolean
          name: string
          recipient_type?: string
          template_id?: string | null
          trigger_config?: NonNullable<Json>
          trigger_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          delay_minutes?: number
          description?: string
          id?: string
          is_active?: boolean
          name?: string
          recipient_type?: string
          template_id?: string | null
          trigger_config?: NonNullable<Json>
          trigger_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_automation_rules_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_templates: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          placeholders: string[]
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          placeholders?: string[]
          subject?: string
          updated_at?: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          placeholders?: string[]
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      employee_notification_prefs: {
        Row: {
          email_enabled: boolean | null
          in_app_enabled: boolean | null
          notification_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email_enabled?: boolean | null
          in_app_enabled?: boolean | null
          notification_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          email_enabled?: boolean | null
          in_app_enabled?: boolean | null
          notification_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      employees: {
        Row: {
          agency_id: string
          avatar: string | null
          can_receive_leads: boolean
          created_at: string
          email: string
          id: string
          name: string
          role: string
          source: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agency_id: string
          avatar?: string | null
          can_receive_leads?: boolean
          created_at?: string
          email: string
          id: string
          name: string
          role?: string
          source?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          agency_id?: string
          avatar?: string | null
          can_receive_leads?: boolean
          created_at?: string
          email?: string
          id?: string
          name?: string
          role?: string
          source?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      escalation_processes: {
        Row: {
          applies_to_all_sources: boolean
          created_at: string
          description: string
          id: string
          is_active: boolean
          main_process_status: string
          name: string
          priority: number
          source_filters: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applies_to_all_sources?: boolean
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          main_process_status: string
          name?: string
          priority?: number
          source_filters?: string[]
          updated_at?: string
        }
        Update: {
          applies_to_all_sources?: boolean
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          main_process_status?: string
          name?: string
          priority?: number
          source_filters?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      escalation_rules: {
        Row: {
          action_type: string
          action_value: string
          condition_type: string
          condition_value: string
          created_at: string
          delay_minutes: number
          escalation_process_id: string
          id: string
          is_active: boolean
          sort_order: number
          test_only: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_type?: string
          action_value?: string
          condition_type?: string
          condition_value?: string
          created_at?: string
          delay_minutes?: number
          escalation_process_id: string
          id?: string
          is_active?: boolean
          sort_order?: number
          test_only?: boolean
          updated_at?: string
        }
        Update: {
          action_type?: string
          action_value?: string
          condition_type?: string
          condition_value?: string
          created_at?: string
          delay_minutes?: number
          escalation_process_id?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          test_only?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "escalation_rules_escalation_process_id_fkey"
            columns: ["escalation_process_id"]
            isOneToOne: false
            referencedRelation: "escalation_processes"
            referencedColumns: ["id"]
          },
        ]
      }
      escalation_wizard_links: {
        Row: {
          created_at: string
          delay_minutes: number
          escalation_process_id: string
          id: string
          is_active: boolean
          sort_order: number
          start_step_id: string
          test_only: boolean
          updated_at: string
          wizard_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delay_minutes?: number
          escalation_process_id: string
          id?: string
          is_active?: boolean
          sort_order?: number
          start_step_id?: string
          test_only?: boolean
          updated_at?: string
          wizard_id: string
        }
        Update: {
          created_at?: string
          delay_minutes?: number
          escalation_process_id?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          start_step_id?: string
          test_only?: boolean
          updated_at?: string
          wizard_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "escalation_wizard_links_escalation_process_id_fkey"
            columns: ["escalation_process_id"]
            isOneToOne: false
            referencedRelation: "escalation_processes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escalation_wizard_links_wizard_id_fkey"
            columns: ["wizard_id"]
            isOneToOne: false
            referencedRelation: "wizards"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          attachments: NonNullable<Json>
          category: string
          created_at: string
          created_by_email: string
          created_by_name: string
          created_by_user_id: string
          description: string
          id: string
          priority: string
          resolved_at: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          category?: string
          created_at?: string
          created_by_email?: string
          created_by_name?: string
          created_by_user_id: string
          description?: string
          id?: string
          priority?: string
          resolved_at?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          attachments?: NonNullable<Json>
          category?: string
          created_at?: string
          created_by_email?: string
          created_by_name?: string
          created_by_user_id?: string
          description?: string
          id?: string
          priority?: string
          resolved_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      feedback_comments: {
        Row: {
          attachments: NonNullable<Json>
          comment: string
          created_at: string
          created_by_name: string
          created_by_user_id: string
          feedback_id: string
          id: string
          is_official: boolean
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          comment: string
          created_at?: string
          created_by_name?: string
          created_by_user_id: string
          feedback_id: string
          id?: string
          is_official?: boolean
        }
        Update: {
          attachments?: NonNullable<Json>
          comment?: string
          created_at?: string
          created_by_name?: string
          created_by_user_id?: string
          feedback_id?: string
          id?: string
          is_official?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "feedback_comments_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "feedback"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_progress: {
        Row: {
          created_at: string
          goal_id: string
          id: string
          note: string
          recorded_at: string
          recorded_by: string | null
          value: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          goal_id: string
          id?: string
          note?: string
          recorded_at?: string
          recorded_by?: string | null
          value?: number
        }
        Update: {
          created_at?: string
          goal_id?: string
          id?: string
          note?: string
          recorded_at?: string
          recorded_by?: string | null
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "goal_progress_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          agency_id: string | null
          category: string
          created_at: string
          created_by: string | null
          current_value: number
          deadline: string | null
          description: string
          employee_id: string
          id: string
          quarter: string
          source: string
          status: string
          target_value: number
          title: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agency_id?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          current_value?: number
          deadline?: string | null
          description?: string
          employee_id: string
          id?: string
          quarter?: string
          source?: string
          status?: string
          target_value?: number
          title: string
          unit?: string
          updated_at?: string
        }
        Update: {
          agency_id?: string | null
          category?: string
          created_at?: string
          created_by?: string | null
          current_value?: number
          deadline?: string | null
          description?: string
          employee_id?: string
          id?: string
          quarter?: string
          source?: string
          status?: string
          target_value?: number
          title?: string
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      insights_requests: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          lead_id: string
          reminder_sent_at: string | null
          responses: Json | null
          sent_at: string
          sent_via: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          lead_id: string
          reminder_sent_at?: string | null
          responses?: Json | null
          sent_at?: string
          sent_via?: string
          status?: string
          token?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          lead_id?: string
          reminder_sent_at?: string | null
          responses?: Json | null
          sent_at?: string
          sent_via?: string
          status?: string
          token?: string
        }
        Relationships: []
      }
      integrations: {
        Row: {
          api_key: string
          connected: boolean
          created_at: string
          description: string
          icon: string
          id: string
          method: string
          name: string
          updated_at: string
          zapier_webhook: string
        }
        ComputedFields: never
        Insert: {
          api_key?: string
          connected?: boolean
          created_at?: string
          description?: string
          icon?: string
          id: string
          method?: string
          name: string
          updated_at?: string
          zapier_webhook?: string
        }
        Update: {
          api_key?: string
          connected?: boolean
          created_at?: string
          description?: string
          icon?: string
          id?: string
          method?: string
          name?: string
          updated_at?: string
          zapier_webhook?: string
        }
        Relationships: []
      }
      interview_calendar_events: {
        Row: {
          appointment_id: string
          calendar_id: string | null
          created_at: string
          id: string
          meeting_url: string | null
          microsoft_event_id: string
          organizer_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          calendar_id?: string | null
          created_at?: string
          id?: string
          meeting_url?: string | null
          microsoft_event_id: string
          organizer_user_id: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          calendar_id?: string | null
          created_at?: string
          id?: string
          meeting_url?: string | null
          microsoft_event_id?: string
          organizer_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      lead_assessment_answers: {
        Row: {
          answer: string | null
          answered_at: string
          answered_by: string | null
          catalog_version_id: string | null
          id: string
          is_required_snapshot: boolean
          is_warning_snapshot: boolean
          lead_id: string
          points: number | null
          question_id: string
          question_text_snapshot: string | null
          remark: string | null
          step: number
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answered_at?: string
          answered_by?: string | null
          catalog_version_id?: string | null
          id?: string
          is_required_snapshot?: boolean
          is_warning_snapshot?: boolean
          lead_id: string
          points?: number | null
          question_id: string
          question_text_snapshot?: string | null
          remark?: string | null
          step: number
        }
        Update: {
          answer?: string | null
          answered_at?: string
          answered_by?: string | null
          catalog_version_id?: string | null
          id?: string
          is_required_snapshot?: boolean
          is_warning_snapshot?: boolean
          lead_id?: string
          points?: number | null
          question_id?: string
          question_text_snapshot?: string | null
          remark?: string | null
          step?: number
        }
        Relationships: [
          {
            foreignKeyName: "lead_assessment_answers_catalog_version_id_fkey"
            columns: ["catalog_version_id"]
            isOneToOne: false
            referencedRelation: "assessment_catalog_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_assessment_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "assessment_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_assessment_audit: {
        Row: {
          changed_at: string
          changed_by: string | null
          field: string
          id: string
          lead_id: string
          new_value: string | null
          old_value: string | null
          reason: string | null
          step: number | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          field: string
          id?: string
          lead_id: string
          new_value?: string | null
          old_value?: string | null
          reason?: string | null
          step?: number | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          field?: string
          id?: string
          lead_id?: string
          new_value?: string | null
          old_value?: string | null
          reason?: string | null
          step?: number | null
        }
        Relationships: []
      }
      lead_assessment_steps: {
        Row: {
          catalog_version_id: string | null
          check_due_date: string | null
          check_in_step: number | null
          check_owner: string | null
          completed_at: string | null
          completed_by: string | null
          decision: string | null
          final_grade: string | null
          id: string
          lead_id: string
          max_score: number | null
          open_point: string | null
          reason: string | null
          required_met: number | null
          required_total: number | null
          score: number | null
          status_before_stop: string | null
          step: number
          system_grade: string | null
        }
        ComputedFields: never
        Insert: {
          catalog_version_id?: string | null
          check_due_date?: string | null
          check_in_step?: number | null
          check_owner?: string | null
          completed_at?: string | null
          completed_by?: string | null
          decision?: string | null
          final_grade?: string | null
          id?: string
          lead_id: string
          max_score?: number | null
          open_point?: string | null
          reason?: string | null
          required_met?: number | null
          required_total?: number | null
          score?: number | null
          status_before_stop?: string | null
          step: number
          system_grade?: string | null
        }
        Update: {
          catalog_version_id?: string | null
          check_due_date?: string | null
          check_in_step?: number | null
          check_owner?: string | null
          completed_at?: string | null
          completed_by?: string | null
          decision?: string | null
          final_grade?: string | null
          id?: string
          lead_id?: string
          max_score?: number | null
          open_point?: string | null
          reason?: string | null
          required_met?: number | null
          required_total?: number | null
          score?: number | null
          status_before_stop?: string | null
          step?: number
          system_grade?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_assessment_steps_catalog_version_id_fkey"
            columns: ["catalog_version_id"]
            isOneToOne: false
            referencedRelation: "assessment_catalog_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_assessment_tasks: {
        Row: {
          created_at: string
          done_at: string | null
          due_date: string | null
          from_step: number
          id: string
          lead_id: string
          owner: string | null
          resolution: string | null
          status: string
          target_step: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done_at?: string | null
          due_date?: string | null
          from_step: number
          id?: string
          lead_id: string
          owner?: string | null
          resolution?: string | null
          status?: string
          target_step?: number | null
          title: string
        }
        Update: {
          created_at?: string
          done_at?: string | null
          due_date?: string | null
          from_step?: number
          id?: string
          lead_id?: string
          owner?: string | null
          resolution?: string | null
          status?: string
          target_step?: number | null
          title?: string
        }
        Relationships: []
      }
      lead_document_waivers: {
        Row: {
          created_at: string
          doc_key: string
          id: string
          lead_id: string
          reason: string
          waived_by: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_key: string
          id?: string
          lead_id: string
          reason?: string
          waived_by?: string
        }
        Update: {
          created_at?: string
          doc_key?: string
          id?: string
          lead_id?: string
          reason?: string
          waived_by?: string
        }
        Relationships: []
      }
      lead_management_approvals: {
        Row: {
          comment: string | null
          decided_at: string
          decision: string
          id: string
          lead_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          decided_at?: string
          decision: string
          id?: string
          lead_id: string
          user_id: string
        }
        Update: {
          comment?: string | null
          decided_at?: string
          decision?: string
          id?: string
          lead_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_management_approvals_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_personal_data: {
        Row: {
          data: NonNullable<Json>
          lead_id: string
          updated_at: string
          updated_by: string | null
          updated_via: string
          version: number
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          lead_id: string
          updated_at?: string
          updated_by?: string | null
          updated_via?: string
          version?: number
        }
        Update: {
          data?: NonNullable<Json>
          lead_id?: string
          updated_at?: string
          updated_by?: string | null
          updated_via?: string
          version?: number
        }
        Relationships: []
      }
      lead_personal_data_versions: {
        Row: {
          data: NonNullable<Json>
          id: string
          lead_id: string
          updated_at: string
          updated_by: string
          updated_via: string
          version: number
        }
        ComputedFields: never
        Insert: {
          data?: NonNullable<Json>
          id?: string
          lead_id: string
          updated_at?: string
          updated_by?: string
          updated_via?: string
          version: number
        }
        Update: {
          data?: NonNullable<Json>
          id?: string
          lead_id?: string
          updated_at?: string
          updated_by?: string
          updated_via?: string
          version?: number
        }
        Relationships: []
      }
      lead_sources: {
        Row: {
          color: string
          created_at: string
          icon: string
          id: string
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          icon?: string
          id: string
          label: string
          sort_order?: number
        }
        Update: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      leads: {
        Row: {
          address: string
          agency_id: string
          alt_email: string
          alt_phone: string
          approval_history: NonNullable<Json>
          approval_reminder_count: number
          approval_stage: string
          approval_status: string
          approved_by_role: string
          assigned_approver_role: string
          assigned_approver_user_id: string | null
          birth_date: string | null
          callback_count: number
          campaign: string
          canton: string
          canton_code: string
          city: string
          contract_generation_unlocked: boolean
          controlling_direct_to_hr: boolean
          controlling_query_at: string | null
          controlling_query_by: string | null
          controlling_query_open: boolean
          controlling_query_text: string | null
          created_at: string
          email: string
          employee_id: string
          id: string
          is_demo: boolean
          is_read: boolean
          last_approval_reminder_at: string | null
          lead_lifecycle: string
          name: string
          not_reached_count: number
          not_reached_last_at: string | null
          notes: string
          original_employee_id: string
          phone: string
          plz: string
          position: string
          salutation: string
          source: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          agency_id: string
          alt_email?: string
          alt_phone?: string
          approval_history?: NonNullable<Json>
          approval_reminder_count?: number
          approval_stage?: string
          approval_status?: string
          approved_by_role?: string
          assigned_approver_role?: string
          assigned_approver_user_id?: string | null
          birth_date?: string | null
          callback_count?: number
          campaign?: string
          canton?: string
          canton_code?: string
          city?: string
          contract_generation_unlocked?: boolean
          controlling_direct_to_hr?: boolean
          controlling_query_at?: string | null
          controlling_query_by?: string | null
          controlling_query_open?: boolean
          controlling_query_text?: string | null
          created_at?: string
          email: string
          employee_id: string
          id: string
          is_demo?: boolean
          is_read?: boolean
          last_approval_reminder_at?: string | null
          lead_lifecycle?: string
          name: string
          not_reached_count?: number
          not_reached_last_at?: string | null
          notes?: string
          original_employee_id?: string
          phone?: string
          plz?: string
          position?: string
          salutation?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Update: {
          address?: string
          agency_id?: string
          alt_email?: string
          alt_phone?: string
          approval_history?: NonNullable<Json>
          approval_reminder_count?: number
          approval_stage?: string
          approval_status?: string
          approved_by_role?: string
          assigned_approver_role?: string
          assigned_approver_user_id?: string | null
          birth_date?: string | null
          callback_count?: number
          campaign?: string
          canton?: string
          canton_code?: string
          city?: string
          contract_generation_unlocked?: boolean
          controlling_direct_to_hr?: boolean
          controlling_query_at?: string | null
          controlling_query_by?: string | null
          controlling_query_open?: boolean
          controlling_query_text?: string | null
          created_at?: string
          email?: string
          employee_id?: string
          id?: string
          is_demo?: boolean
          is_read?: boolean
          last_approval_reminder_at?: string | null
          lead_lifecycle?: string
          name?: string
          not_reached_count?: number
          not_reached_last_at?: string | null
          notes?: string
          original_employee_id?: string
          phone?: string
          plz?: string
          position?: string
          salutation?: string
          source?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      microsoft_calendar_connections: {
        Row: {
          access_token: string
          active: boolean
          connected_at: string
          created_at: string
          email: string
          id: string
          last_sync_at: string | null
          microsoft_user_id: string
          refresh_token: string | null
          scopes: string[]
          tenant_id: string
          token_expires_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          active?: boolean
          connected_at?: string
          created_at?: string
          email: string
          id?: string
          last_sync_at?: string | null
          microsoft_user_id: string
          refresh_token?: string | null
          scopes?: string[]
          tenant_id: string
          token_expires_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string
          active?: boolean
          connected_at?: string
          created_at?: string
          email?: string
          id?: string
          last_sync_at?: string | null
          microsoft_user_id?: string
          refresh_token?: string | null
          scopes?: string[]
          tenant_id?: string
          token_expires_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      news_banners: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          message: string
          updated_at: string
          variant: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          message: string
          updated_at?: string
          variant?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          message?: string
          updated_at?: string
          variant?: string
        }
        Relationships: []
      }
      notification_activity_log: {
        Row: {
          channel: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          error: string | null
          id: string
          metadata: Json | null
          notification_type: string
          recipient_email: string | null
          recipient_name: string | null
          recipient_user_id: string | null
          status: string
          subject: string | null
          trigger_label: string | null
          trigger_source: string
          triggered_by_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          error?: string | null
          id?: string
          metadata?: Json | null
          notification_type: string
          recipient_email?: string | null
          recipient_name?: string | null
          recipient_user_id?: string | null
          status?: string
          subject?: string | null
          trigger_label?: string | null
          trigger_source?: string
          triggered_by_user_id?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          error?: string | null
          id?: string
          metadata?: Json | null
          notification_type?: string
          recipient_email?: string | null
          recipient_name?: string | null
          recipient_user_id?: string | null
          status?: string
          subject?: string | null
          trigger_label?: string | null
          trigger_source?: string
          triggered_by_user_id?: string | null
        }
        Relationships: []
      }
      notification_role_settings: {
        Row: {
          email_enabled: boolean
          id: string
          in_app_enabled: boolean
          notification_type: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          notification_type: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Update: {
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          notification_type?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          description: string
          id: string
          lead_id: string | null
          read: boolean
          recipient_user_id: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          lead_id?: string | null
          read?: boolean
          recipient_user_id?: string | null
          title: string
          type: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          lead_id?: string | null
          read?: boolean
          recipient_user_id?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
      personnel_requests: {
        Row: {
          completed_at: string | null
          created_at: string
          expires_at: string
          id: string
          lead_id: string
          reminder_sent_at: string | null
          sent_at: string
          sent_via: string
          status: string
          token: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          lead_id: string
          reminder_sent_at?: string | null
          sent_at?: string
          sent_via?: string
          status?: string
          token?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          lead_id?: string
          reminder_sent_at?: string | null
          sent_at?: string
          sent_via?: string
          status?: string
          token?: string
        }
        Relationships: []
      }
      process_flow_drafts: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          edges: NonNullable<Json>
          id: string
          is_test_active: boolean
          name: string
          nodes: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string
          edges?: NonNullable<Json>
          id?: string
          is_test_active?: boolean
          name?: string
          nodes?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          edges?: NonNullable<Json>
          id?: string
          is_test_active?: boolean
          name?: string
          nodes?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      status_wizard_results: {
        Row: {
          answers: NonNullable<Json>
          completed_by: string
          created_at: string
          feedback: string
          id: string
          lead_id: string
          lead_withdrawn: boolean
          original_employee_id: string
          reassigned_to: string
          wizard_type: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          completed_by?: string
          created_at?: string
          feedback?: string
          id?: string
          lead_id: string
          lead_withdrawn?: boolean
          original_employee_id?: string
          reassigned_to?: string
          wizard_type: string
        }
        Update: {
          answers?: NonNullable<Json>
          completed_by?: string
          created_at?: string
          feedback?: string
          id?: string
          lead_id?: string
          lead_withdrawn?: boolean
          original_employee_id?: string
          reassigned_to?: string
          wizard_type?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          agency_id: string
          assigned_to: string
          created_at: string
          created_by: string | null
          description: string
          due_date: string | null
          id: string
          lead_id: string
          lead_status: string | null
          priority: string
          source: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agency_id: string
          assigned_to: string
          created_at?: string
          created_by?: string | null
          description?: string
          due_date?: string | null
          id?: string
          lead_id: string
          lead_status?: string | null
          priority?: string
          source?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          agency_id?: string
          assigned_to?: string
          created_at?: string
          created_by?: string | null
          description?: string
          due_date?: string | null
          id?: string
          lead_id?: string
          lead_status?: string | null
          priority?: string
          source?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      welcome_lead_tokens: {
        Row: {
          action: string | null
          created_at: string
          expires_at: string
          insights_request_id: string | null
          lead_id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          created_at?: string
          expires_at?: string
          insights_request_id?: string | null
          lead_id: string
          token?: string
          used_at?: string | null
        }
        Update: {
          action?: string | null
          created_at?: string
          expires_at?: string
          insights_request_id?: string | null
          lead_id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "welcome_lead_tokens_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      welcome_wizard_config: {
        Row: {
          appointments_video_intro: string | null
          appointments_video_title: string | null
          auto_sources: string[]
          button_proceed_label: string
          button_reject_label: string
          email_html: string
          email_subject: string
          enabled: boolean
          id: boolean
          page_intro: string
          page_title: string
          proceed_confirmation_text: string
          reject_confirmation_text: string
          thumbnail_url: string | null
          thumbnail_url_appointments: string | null
          updated_at: string
          updated_by: string | null
          video_url: string | null
          video_url_appointments: string | null
        }
        ComputedFields: never
        Insert: {
          appointments_video_intro?: string | null
          appointments_video_title?: string | null
          auto_sources?: string[]
          button_proceed_label?: string
          button_reject_label?: string
          email_html?: string
          email_subject?: string
          enabled?: boolean
          id?: boolean
          page_intro?: string
          page_title?: string
          proceed_confirmation_text?: string
          reject_confirmation_text?: string
          thumbnail_url?: string | null
          thumbnail_url_appointments?: string | null
          updated_at?: string
          updated_by?: string | null
          video_url?: string | null
          video_url_appointments?: string | null
        }
        Update: {
          appointments_video_intro?: string | null
          appointments_video_title?: string | null
          auto_sources?: string[]
          button_proceed_label?: string
          button_reject_label?: string
          email_html?: string
          email_subject?: string
          enabled?: boolean
          id?: boolean
          page_intro?: string
          page_title?: string
          proceed_confirmation_text?: string
          reject_confirmation_text?: string
          thumbnail_url?: string | null
          thumbnail_url_appointments?: string | null
          updated_at?: string
          updated_by?: string | null
          video_url?: string | null
          video_url_appointments?: string | null
        }
        Relationships: []
      }
      wizards: {
        Row: {
          created_at: string
          id: string
          name: string
          rules: NonNullable<Json>
          status: string
          steps: NonNullable<Json>
          type: string
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name?: string
          rules?: NonNullable<Json>
          status?: string
          steps?: NonNullable<Json>
          type?: string
          updated_at?: string
          version?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          rules?: NonNullable<Json>
          status?: string
          steps?: NonNullable<Json>
          type?: string
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_lead: { Args: { _lead_id: string }; Returns: boolean }
      can_edit_lead: { Args: { _lead_id: string }; Returns: boolean }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      dispatch_notification: {
        Args: {
          _description: string
          _entity_id: string
          _entity_type: string
          _lead_id: string
          _title: string
          _trigger_label: string
          _triggered_by?: string
          _type: string
        }
        Returns: undefined
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      get_current_employee_agency: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_current_employee_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_geschaeftsleitung_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          display_name: string
          user_id: string
        }[]
      }
      get_notification_recipients:
        | {
            Args: { _channel: string; _notification_type: string }
            Returns: {
              email: string
              employee_name: string
              user_id: string
            }[]
          }
        | {
            Args: {
              _channel: string
              _lead_id?: string
              _notification_type: string
            }
            Returns: {
              email: string
              employee_name: string
              user_id: string
            }[]
          }
      get_role_users: {
        Args: { _role: Database["public"]["Enums"]["app_role"] }
        Returns: {
          avatar_url: string
          display_name: string
          user_id: string
        }[]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_contract_permission: {
        Args: { _perm: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_my_agency: { Args: { _agency_id: string }; Returns: boolean }
      lead_assessment_stopped: { Args: { _lead_id: string }; Returns: boolean }
      lead_gate_active: { Args: { _lead_id: string }; Returns: boolean }
      lead_step_released: {
        Args: { _lead_id: string; _step: number }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      resolve_agency_by_canton: {
        Args: { _canton_code: string }
        Returns: string
      }
      resolve_employee_by_agency: {
        Args: { _agency_id: string }
        Returns: string
      }
      status_label: { Args: { _status: string }; Returns: string }
    }
    Enums: {
      app_role:
        | "superadmin"
        | "admin"
        | "backoffice"
        | "analyst"
        | "teamleiter"
        | "controlling"
        | "geschaeftsleitung"
        | "hr"
        | "agency_manager"
        | "employee"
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
      app_role: [
        "superadmin",
        "admin",
        "backoffice",
        "analyst",
        "teamleiter",
        "controlling",
        "geschaeftsleitung",
        "hr",
        "agency_manager",
        "employee",
      ],
    },
  },
} as const
