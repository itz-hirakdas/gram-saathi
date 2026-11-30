
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: object, status = 200) =>
    new Response(JSON.stringify(data), {
        status,
        headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
        },
    });

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    if (req.method !== "POST") {
        return jsonResponse({ error: "Method not allowed" }, 405);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
        console.error("Missing Supabase environment configuration.");

        return jsonResponse({
            error: "Server configuration missing"
        }, 500);
    }

    // Server-side administrative client
    const adminClient = createClient(
        supabaseUrl,
        serviceRoleKey,
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        }
    );

    try {
        // =====================================
        // 1. VERIFY AUTHENTICATED USER
        // =====================================

        const authHeader = req.headers.get("Authorization");

        if (!authHeader?.startsWith("Bearer ")) {
            return jsonResponse({
                error: "Unauthorized"
            }, 401);
        }

        const token = authHeader.substring(7);

        // Separate client for JWT verification
        const authClient = createClient(
            supabaseUrl,
            anonKey,
            {
                auth: {
                    autoRefreshToken: false,
                    persistSession: false,
                },
                global: {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            }
        );

        const {
            data: { user },
            error: authError,
        } = await authClient.auth.getUser();

        if (authError || !user) {
            console.error("Authentication verification failed:", authError?.message);

            return jsonResponse({
                error: "Invalid authentication"
            }, 401);
        }

        // =====================================
        // 2. VERIFY ADMIN ROLE
        // =====================================

        const {
            data: adminProfile,
            error: adminError
        } = await adminClient
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .maybeSingle();

        if (adminError || adminProfile?.role !== "admin") {
            console.error("Admin verification failed:", {
                userId: user.id,
                profile: adminProfile,
                error: adminError?.message,
                code: adminError?.code
            });

            return jsonResponse({
                error: "Admin access required",
                profile_found: !!adminProfile,
                profile_role: adminProfile?.role || null,
                database_error: adminError?.message || null,
                database_error_code: adminError?.code || null
            }, 403);
        }

        // =====================================
        // 3. READ REQUEST BODY
        // =====================================

        const body = await req.json();

        const {
            full_name,
            email,
            password,
            phone,
            officer_level,
            state,
            district,
            block,
            gram_panchayat,
        } = body;

        // =====================================
        // 4. VALIDATE REQUIRED FIELDS
        // =====================================

        if (
            typeof full_name !== "string" ||
            !full_name.trim() ||
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            password.length < 8 ||
            typeof phone !== "string" ||
            !phone.trim() ||
            state !== "West Bengal"
        ) {
            return jsonResponse({
                error: "Please provide valid required fields. Password must be at least 8 characters and state must be West Bengal."
            }, 400);
        }

        const roleMap: Record<string, string> = {
            gp: "gp_officer",
            block: "block_officer",
            district: "district_officer",
            state: "state_officer",
        };

        const officerRole = roleMap[officer_level];

        if (!officerRole) {
            return jsonResponse({
                error: "Invalid officer level"
            }, 400);
        }

        if (
            (officer_level === "gp" &&
                (!district?.trim() ||
                    !block?.trim() ||
                    !gram_panchayat?.trim())) ||

            (officer_level === "block" &&
                (!district?.trim() || !block?.trim())) ||

            (officer_level === "district" &&
                !district?.trim())
        ) {
            return jsonResponse({
                error: "Required jurisdiction details are missing"
            }, 400);
        }

        // =====================================
        // 5. VERIFY JURISDICTION
        // =====================================

        if (officer_level !== "state") {
            const { data: districtRecord, error: districtError } =
                await adminClient
                    .from("wb_districts")
                    .select("district")
                    .eq("district", district.trim())
                    .maybeSingle();

            if (districtError || !districtRecord) {
                return jsonResponse({
                    error: "Invalid West Bengal district"
                }, 400);
            }
        }

        if (["gp", "block"].includes(officer_level)) {
            const { data: blockRecord, error: blockError } =
                await adminClient
                    .from("wb_locations")
                    .select("block")
                    .eq("district", district.trim())
                    .eq("block", block.trim())
                    .limit(1);

            if (blockError || !blockRecord?.length) {
                return jsonResponse({
                    error: "Invalid block for the selected district"
                }, 400);
            }
        }

        if (officer_level === "gp") {
            const { data: gpRecord, error: gpError } =
                await adminClient
                    .from("wb_locations")
                    .select("gram_panchayat")
                    .eq("district", district.trim())
                    .eq("block", block.trim())
                    .eq("gram_panchayat", gram_panchayat.trim())
                    .maybeSingle();

            if (gpError || !gpRecord) {
                return jsonResponse({
                    error: "Invalid Gram Panchayat for the selected block"
                }, 400);
            }
        }

        // =====================================
        // 6. CREATE AUTHENTICATION ACCOUNT
        // =====================================

        const normalizedEmail = email.trim().toLowerCase();

        const {
            data: authData,
            error: createError
        } = await adminClient.auth.admin.createUser({
            email: normalizedEmail,
            password,
            email_confirm: true,
            user_metadata: {
                full_name: full_name.trim(),
            },
        });

        if (createError || !authData.user) {
            console.error("Officer account creation failed:", createError?.message);

            return jsonResponse({
                error: createError?.message || "Account creation failed"
            }, 400);
        }

        const officerId = authData.user.id;

        // =====================================
        // 7. SAVE OFFICER PROFILE
        // =====================================

        const { error: profileError } = await adminClient
            .from("profiles")
            .upsert({
                id: officerId,
                full_name: full_name.trim(),
                email: normalizedEmail,
                phone: phone.trim(),
                role: officerRole,
                state: "West Bengal",
                district: district?.trim() || null,
                block: block?.trim() || null,
                gram_panchayat: gram_panchayat?.trim() || null,
            }, {
                onConflict: "id"
            });

        if (profileError) {
            console.error("Officer profile creation failed:", profileError.message);

            await adminClient.auth.admin.deleteUser(officerId);

            return jsonResponse({
                error: "Profile creation failed: " + profileError.message
            }, 500);
        }

        // =====================================
        // 8. SAVE OFFICER ASSIGNMENT
        // =====================================

        const { error: assignmentError } = await adminClient
            .from("officer_assignments")
            .insert({
                officer_id: officerId,
                officer_level,
                state: "West Bengal",
                district: district?.trim() || null,
                block: block?.trim() || null,
                gram_panchayat: gram_panchayat?.trim() || null,
            });

        if (assignmentError) {
            console.error("Officer assignment failed:", assignmentError.message);

            await adminClient.auth.admin.deleteUser(officerId);

            return jsonResponse({
                error: "Officer assignment failed: " + assignmentError.message
            }, 500);
        }

        // =====================================
        // 9. SUCCESS RESPONSE
        // =====================================

        return jsonResponse({
            success: true,
            message: "Officer account created successfully",
            officer_id: officerId,
        }, 201);

    } catch (error) {
        console.error("Create officer error:", error);

        return jsonResponse({
            error: "An unexpected server error occurred"
        }, 500);
    }
});
