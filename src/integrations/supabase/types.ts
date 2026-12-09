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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      demo_requests: {
        Row: {
          company_name: string
          contact_name: string
          created_at: string
          email: string
          fleet_size: string
          id: string
          message: string
          phone: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          contact_name: string
          created_at?: string
          email: string
          fleet_size?: string
          id?: string
          message?: string
          phone?: string
        }
        Update: {
          company_name?: string
          contact_name?: string
          created_at?: string
          email?: string
          fleet_size?: string
          id?: string
          message?: string
          phone?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          display_name: string
          id: string
          preferences: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          display_name?: string
          id: string
          preferences?: NonNullable<Json>
        }
        Update: {
          avatar_url?: string | null
          display_name?: string
          id?: string
          preferences?: NonNullable<Json>
        }
        Relationships: []
      }
      transport_audit: {
        Row: {
          action: string
          actor_id: string
          after_value: Json | null
          before_value: Json | null
          booking_id: string | null
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          after_value?: Json | null
          before_value?: Json | null
          booking_id?: string | null
          created_at?: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string
          after_value?: Json | null
          before_value?: Json | null
          booking_id?: string | null
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_audit_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "transport_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_bookings: {
        Row: {
          bus: string
          code: string
          company_id: string
          created_at: string
          due: string | null
          id: string
          method: string
          paid: number
          passenger: string
          seats: number[]
          status: string
          ticket_code: string
          total: number
          travel_date: string
          trip: string
          trip_id: string | null
        }
        ComputedFields: never
        Insert: {
          bus: string
          code: string
          company_id: string
          created_at?: string
          due?: string | null
          id?: string
          method: string
          paid?: number
          passenger?: string
          seats: number[]
          status?: string
          ticket_code?: string
          total: number
          travel_date: string
          trip: string
          trip_id?: string | null
        }
        Update: {
          bus?: string
          code?: string
          company_id?: string
          created_at?: string
          due?: string | null
          id?: string
          method?: string
          paid?: number
          passenger?: string
          seats?: number[]
          status?: string
          ticket_code?: string
          total?: number
          travel_date?: string
          trip?: string
          trip_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transport_bookings_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "transport_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transport_bookings_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "transport_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_companies: {
        Row: {
          active: boolean
          address: string
          created_at: string
          credit_limit: number
          email: string
          id: string
          manager: string
          name: string
          payment: string
          phone: string
          tax: string
          user_id: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string
          created_at?: string
          credit_limit?: number
          email: string
          id?: string
          manager?: string
          name: string
          payment?: string
          phone?: string
          tax?: string
          user_id?: string | null
          username: string
        }
        Update: {
          active?: boolean
          address?: string
          created_at?: string
          credit_limit?: number
          email?: string
          id?: string
          manager?: string
          name?: string
          payment?: string
          phone?: string
          tax?: string
          user_id?: string | null
          username?: string
        }
        Relationships: []
      }
      transport_trips: {
        Row: {
          active: boolean
          arrive_time: string
          child_price: number
          company_id: string | null
          created_at: string
          depart_time: string
          description: string
          destination: string
          discount_percent: number
          extra_fee: number
          id: string
          origin: string
          price: number
          route: string
          status: string
          stops: string[]
          title: string
          travel_date: string
          trip_type: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          arrive_time?: string
          child_price?: number
          company_id?: string | null
          created_at?: string
          depart_time?: string
          description?: string
          destination?: string
          discount_percent?: number
          extra_fee?: number
          id?: string
          origin?: string
          price: number
          route: string
          status?: string
          stops?: string[]
          title?: string
          travel_date: string
          trip_type?: string
          vehicle_id: string
        }
        Update: {
          active?: boolean
          arrive_time?: string
          child_price?: number
          company_id?: string | null
          created_at?: string
          depart_time?: string
          description?: string
          destination?: string
          discount_percent?: number
          extra_fee?: number
          id?: string
          origin?: string
          price?: number
          route?: string
          status?: string
          stops?: string[]
          title?: string
          travel_date?: string
          trip_type?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_trips_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "transport_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transport_trips_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "transport_vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_vehicles: {
        Row: {
          ac: boolean
          active: boolean
          capacity: number
          created_at: string
          disabled_seats: number[]
          id: string
          layout: string
          model: string
          name: string
          owner: string
          plate: string
          type: string
          wifi: boolean
          year: number
        }
        ComputedFields: never
        Insert: {
          ac?: boolean
          active?: boolean
          capacity: number
          created_at?: string
          disabled_seats?: number[]
          id?: string
          layout?: string
          model?: string
          name: string
          owner?: string
          plate: string
          type: string
          wifi?: boolean
          year?: number
        }
        Update: {
          ac?: boolean
          active?: boolean
          capacity?: number
          created_at?: string
          disabled_seats?: number[]
          id?: string
          layout?: string
          model?: string
          name?: string
          owner?: string
          plate?: string
          type?: string
          wifi?: boolean
          year?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      book_trip_seats: {
        Args: {
          _children?: number
          _company_id: string
          _method: string
          _passenger: string
          _seats: number[]
          _trip_id: string
        }
        Returns: string
      }
      decide_transport_booking: {
        Args: { _accept: boolean; _id: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      record_booking_payment: {
        Args: { _amount: number; _id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "company"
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
      app_role: ["admin", "company"],
    },
  },
} as const
