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
      user_profiles: {
        Row: {
          id: string
          role: 'admin' | 'parent'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          role?: 'admin' | 'parent'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          role?: 'admin' | 'parent'
          created_at?: string
          updated_at?: string
        }
      }
      children: {
        Row: {
          id: string
          parent_id: string
          first_name: string
          surname: string
          address: string
          age: number
          phone_number: string
          school: string
          gender: 'Male' | 'Female'
          email: string | null
          hiv_status: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          parent_id: string
          first_name: string
          surname: string
          address: string
          age: number
          phone_number: string
          school: string
          gender: 'Male' | 'Female'
          email?: string | null
          hiv_status?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          parent_id?: string
          first_name?: string
          surname?: string
          address?: string
          age?: number
          phone_number?: string
          school?: string
          gender?: 'Male' | 'Female'
          email?: string | null
          hiv_status?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      health_records_6_plus: {
        Row: {
          id: string
          child_id: string
          weight: number
          height: number
          bmi: number | null
          water_content: number | null
          fat_content: number | null
          waist_circumference: number | null
          blood_pressure: string | null
          blood_glucose: number | null
          consultation_date: string
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          child_id: string
          weight: number
          height: number
          bmi?: number | null
          water_content?: number | null
          fat_content?: number | null
          waist_circumference?: number | null
          blood_pressure?: string | null
          blood_glucose?: number | null
          consultation_date?: string
          notes?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          child_id?: string
          weight?: number
          height?: number
          bmi?: number | null
          water_content?: number | null
          fat_content?: number | null
          waist_circumference?: number | null
          blood_pressure?: string | null
          blood_glucose?: number | null
          consultation_date?: string
          notes?: string | null
          created_by?: string | null
          created_at?: string
        }
      }
      health_records_0_to_5: {
        Row: {
          id: string
          child_id: string
          weight: number
          height: number
          muac: number | null
          edema: string | null
          z_score: number | null
          consultation_date: string
          notes: string | null
          created_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          child_id: string
          weight: number
          height: number
          muac?: number | null
          edema?: string | null
          z_score?: number | null
          consultation_date?: string
          notes?: string | null
          created_by?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          child_id?: string
          weight?: number
          height?: number
          muac?: number | null
          edema?: string | null
          z_score?: number | null
          consultation_date?: string
          notes?: string | null
          created_by?: string | null
          created_at?: string
        }
      }
    }
  }
}
