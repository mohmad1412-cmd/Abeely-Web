export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      requests: {
        Row: {
          id: string
          author_id: string
          title: string
          description: string
          categories: string[]
          location_city: string
          status: 'active' | 'assigned' | 'completed' | 'cancelled'
          budget_min: number | null
          budget_max: number | null
          images: string[]
          offers_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          author_id: string
          title: string
          description: string
          categories?: string[]
          location_city?: string
          status?: 'active' | 'assigned' | 'completed' | 'cancelled'
          budget_min?: number | null
          budget_max?: number | null
          images?: string[]
          offers_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          author_id?: string
          title?: string
          description?: string
          categories?: string[]
          location_city?: string
          status?: 'active' | 'assigned' | 'completed' | 'cancelled'
          budget_min?: number | null
          budget_max?: number | null
          images?: string[]
          offers_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      offers: {
        Row: {
          id: string
          request_id: string
          provider_id: string
          provider_name: string
          title: string
          description: string
          price: number
          delivery_time: string
          status: 'pending' | 'accepted' | 'rejected' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          request_id: string
          provider_id: string
          provider_name?: string
          title: string
          description?: string
          price: number
          delivery_time?: string
          status?: 'pending' | 'accepted' | 'rejected' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          request_id?: string
          provider_id?: string
          provider_name?: string
          title?: string
          description?: string
          price?: number
          delivery_time?: string
          status?: 'pending' | 'accepted' | 'rejected' | 'completed'
          created_at?: string
          updated_at?: string
        }
      }
      providers: {
        Row: {
          id: string
          business_name: string
          phone: string
          rating: number
          is_verified: boolean
          reputation_score: number
        }
        Insert: {
          id?: string
          business_name: string
          phone: string
          rating?: number
          is_verified?: boolean
          reputation_score?: number
        }
        Update: {
          id?: string
          business_name?: string
          phone?: string
          rating?: number
          is_verified?: boolean
          reputation_score?: number
        }
      }
      provider_preferences: {
        Row: {
          provider_id: string
          categories: string[]
          coverage_json: Json
          notification_settings: Json
        }
        Insert: {
          provider_id: string
          categories?: string[]
          coverage_json?: Json
          notification_settings?: Json
        }
        Update: {
          provider_id?: string
          categories?: string[]
          coverage_json?: Json
          notification_settings?: Json
        }
      }
      profiles: {
        Row: {
          id: string
          phone: string
          display_name: string
          role: 'user' | 'provider'
          interested_categories: string[]
          interested_cities: string[]
        }
        Insert: {
          id: string
          phone?: string
          display_name?: string
          role?: 'user' | 'provider'
          interested_categories?: string[]
          interested_cities?: string[]
        }
        Update: {
          id?: string
          phone?: string
          display_name?: string
          role?: 'user' | 'provider'
          interested_categories?: string[]
          interested_cities?: string[]
        }
      }
      categories: {
        Row: {
          id: string
          label: string
          emoji: string
          main_ar: string
        }
        Insert: {
          id: string
          label: string
          emoji?: string
          main_ar?: string
        }
        Update: {
          id?: string
          label?: string
          emoji?: string
          main_ar?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          message: string
          is_read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          message: string
          is_read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          message?: string
          is_read?: boolean
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

