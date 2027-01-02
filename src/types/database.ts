export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.17";
  };
  public: {
    Tables: {
      category: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          order: number | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          order?: number | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          order?: number | null;
        };
        Relationships: [];
      };
      inventory_items: {
        Row: {
          category: string;
          id: string;
          low_threshold: number;
          name: string;
          quantity: number;
          unit: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          id?: string;
          low_threshold?: number;
          name: string;
          quantity?: number;
          unit?: string;
          updated_at?: string;
        };
        Update: {
          category?: string;
          id?: string;
          low_threshold?: number;
          name?: string;
          quantity?: number;
          unit?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          created_at: string;
          id: string;
          name: string | null;
          order_id: string;
          price: number;
          product_id: string | null;
          quantity: number;
          sugar: number | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name?: string | null;
          order_id: string;
          price: number;
          product_id?: string | null;
          quantity: number;
          sugar?: number | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string | null;
          order_id?: string;
          price?: number;
          product_id?: string | null;
          quantity?: number;
          sugar?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "order_ items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["order_id"];
          },
        ];
      };
      order_payments: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          method: string;
          order_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          method: string;
          order_id: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          method?: string;
          order_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_payments_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["order_id"];
          },
        ];
      };
      orders: {
        Row: {
          cash_received: number | null;
          change_given: number | null;
          created_at: string;
          customer_note: string | null;
          is_completed: boolean;
          order_id: string;
          order_number: number | null;
          payment_method: string | null;
          qr_amount: number | null;
          qr_bank: string | null;
          total: number;
        };
        ComputedFields: never;
        Insert: {
          cash_received?: number | null;
          change_given?: number | null;
          created_at?: string;
          customer_note?: string | null;
          is_completed?: boolean;
          order_id?: string;
          order_number?: number | null;
          payment_method?: string | null;
          qr_amount?: number | null;
          qr_bank?: string | null;
          total: number;
        };
        Update: {
          cash_received?: number | null;
          change_given?: number | null;
          created_at?: string;
          customer_note?: string | null;
          is_completed?: boolean;
          order_id?: string;
          order_number?: number | null;
          payment_method?: string | null;
          qr_amount?: number | null;
          qr_bank?: string | null;
          total?: number;
        };
        Relationships: [];
      };
      products: {
        Row: {
          active: boolean | null;
          category_id: string;
          created_at: string | null;
          id: string;
          image_url: string | null;
          name: string;
          price: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean | null;
          category_id: string;
          created_at?: string | null;
          id?: string;
          image_url?: string | null;
          name: string;
          price: number;
        };
        Update: {
          active?: boolean | null;
          category_id?: string;
          created_at?: string | null;
          id?: string;
          image_url?: string | null;
          name?: string;
          price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "category";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      delete_order_as_owner: {
        Args: { target_order_id: string };
        Returns: boolean;
      };
      is_owner: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_staff_or_owner: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      verify_owner_access: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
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
