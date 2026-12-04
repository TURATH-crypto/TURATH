import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version, x-requested-with",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders })
  const respond = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } })

  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405)

  const url = Deno.env.get("SUPABASE_URL")
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  const authHeader = req.headers.get("Authorization")
  if (!url || !serviceKey || !authHeader) return respond({ error: "Server configuration or authorization missing" }, 401)

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
  const token = authHeader.replace(/^Bearer\s+/i, "")
  const { data: authData, error: authError } = await admin.auth.getUser(token)
  if (authError || !authData.user) return respond({ error: "Unauthorized" }, 401)

  // Bootstrap the original owner and the explicitly approved assistant manager.
  const accountEmail = authData.user.email?.toLowerCase()
  const isOwnerAccount = accountEmail === "turath@gmail.com"
  const isAssistantManager = accountEmail === "youssef@gmail.com"
  if (isOwnerAccount || isAssistantManager) {
    const { error: promoteError } = await admin.from("profiles").upsert({
      id: authData.user.id,
      full_name: String(authData.user.user_metadata?.full_name ?? (isOwnerAccount ? "مدير تراث" : "يوسف جمال")),
      role: isOwnerAccount ? "admin" : "manager",
      active: true,
    }, { onConflict: "id" })
    if (promoteError) return respond({ error: "Could not activate the authorized administrator profile" }, 500)
  }

  const { data: caller, error: profileError } = await admin
    .from("profiles").select("role, active").eq("id", authData.user.id).maybeSingle()
  if (profileError || !caller?.active || !["admin", "manager"].includes(caller.role))
    return respond({ error: "Forbidden: admin role required" }, 403)

  let input: Record<string, unknown>
  try { input = await req.json() } catch { return respond({ error: "Invalid JSON" }, 400) }
  const email = String(input.email ?? "").trim().toLowerCase()
  const password = String(input.password ?? "")
  const full_name = String(input.full_name ?? "").trim()
  const username = String(input.username ?? "").trim() || null
  const job_title = String(input.job_title ?? "").trim() || null
  const department_id = String(input.department_id ?? "").trim() || null
  const requestedRole = String(input.role ?? "employee")
  const role = requestedRole === "publisher" ? "publisher" : "employee"

  if (!email || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || !full_name)
    return respond({ error: "Provide a valid email, full name, and password of at least 8 characters" }, 400)

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
  })
  if (createError || !created.user) return respond({ error: createError?.message ?? "Could not create user" }, 400)

  const { error: insertError } = await admin.from("profiles").insert({
    id: created.user.id, full_name, username, job_title, department_id, role, active: true,
  })
  if (insertError) {
    await admin.auth.admin.deleteUser(created.user.id)
    return respond({ error: "Profile creation failed; account creation was rolled back" }, 500)
  }

  return respond({ id: created.user.id, email, message: "Employee created" }, 201)
})
