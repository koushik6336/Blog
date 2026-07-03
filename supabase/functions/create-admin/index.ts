import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AdminCredentials {
  email: string;
  password: string;
  display_name?: string;
  avatar_url?: string;
  role?: "super_admin" | "admin" | "editor";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Get credentials from request body or environment variables
    let credentials: AdminCredentials;
    
    if (req.method === "POST") {
      const body = await req.json();
      credentials = {
        email: body.email,
        password: body.password,
        display_name: body.display_name || "Admin User",
        avatar_url: body.avatar_url || null,
        role: body.role || "super_admin",
      };
    } else {
      // Fallback to environment variables
      credentials = {
        email: Deno.env.get("ADMIN_EMAIL")!,
        password: Deno.env.get("ADMIN_PASSWORD")!,
        display_name: Deno.env.get("ADMIN_DISPLAY_NAME") || "Admin User",
        avatar_url: Deno.env.get("ADMIN_AVATAR_URL") || null,
        role: (Deno.env.get("ADMIN_ROLE") as "super_admin" | "admin" | "editor") || "super_admin",
      };
    }

    // Validate credentials
    if (!credentials.email || !credentials.password) {
      return new Response(
        JSON.stringify({ error: "Email and password are required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(credentials.email)) {
      return new Response(
        JSON.stringify({ error: "Invalid email format" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Validate password strength (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(credentials.password)) {
      return new Response(
        JSON.stringify({ 
          error: "Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number" 
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check if auth user exists
    const existingUsers = await supabaseAdmin.auth.admin.listUsers();
    const existingAuthUser = existingUsers.data?.users?.find(
      (u) => u.email === credentials.email
    );

    let userId: string;

    if (existingAuthUser) {
      // Update existing auth user password
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        existingAuthUser.id,
        { password: credentials.password }
      );

      if (updateError) {
        return new Response(
          JSON.stringify({ error: `Failed to update password: ${updateError.message}` }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      userId = existingAuthUser.id;

      // Check if admin_users entry exists
      const { data: existingAdmin, error: fetchError } = await supabaseAdmin
        .from("admin_users")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (fetchError) {
        return new Response(
          JSON.stringify({ error: `Database error: ${fetchError.message}` }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      if (!existingAdmin) {
        // Create admin_users entry if it doesn't exist
        const insertData: any = {
          user_id: userId,
          email: credentials.email,
          display_name: credentials.display_name,
          role: credentials.role,
          is_active: true,
        };

        if (credentials.avatar_url) {
          insertData.avatar_url = credentials.avatar_url;
        }

        const { error: adminInsertError } = await supabaseAdmin
          .from("admin_users")
          .insert(insertData);

        if (adminInsertError) {
          return new Response(
            JSON.stringify({ error: `Failed to create admin entry: ${adminInsertError.message}` }),
            {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }
      } else {
        // Update existing admin_users entry
        const updateData: any = {
          is_active: true,
          role: credentials.role,
          display_name: credentials.display_name,
          email: credentials.email,
          updated_at: new Date().toISOString(),
        };

        if (credentials.avatar_url) {
          updateData.avatar_url = credentials.avatar_url;
        }

        const { error: updateError } = await supabaseAdmin
          .from("admin_users")
          .update(updateData)
          .eq("user_id", userId);

        if (updateError) {
          return new Response(
            JSON.stringify({ error: `Failed to update admin: ${updateError.message}` }),
            {
              status: 400,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true,
          message: "Admin user updated successfully", 
          email: credentials.email,
          user_id: userId,
          role: credentials.role
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Create new auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: credentials.email,
      password: credentials.password,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      return new Response(
        JSON.stringify({ error: authError?.message || "Failed to create user" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    userId = authData.user.id;

    // Create admin_users entry
    const insertData: any = {
      user_id: userId,
      email: credentials.email,
      display_name: credentials.display_name,
      role: credentials.role,
      is_active: true,
    };

    if (credentials.avatar_url) {
      insertData.avatar_url = credentials.avatar_url;
    }

    const { error: adminError } = await supabaseAdmin
      .from("admin_users")
      .insert(insertData);

    if (adminError) {
      // Rollback: delete the auth user if admin_users insert fails
      await supabaseAdmin.auth.admin.deleteUser(userId);
      
      return new Response(
        JSON.stringify({ error: `Failed to create admin entry: ${adminError.message}` }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: "Admin user created successfully", 
        email: credentials.email,
        user_id: userId,
        role: credentials.role
      }),
      {
        status: 201,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Edge function error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});