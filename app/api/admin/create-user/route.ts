import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName, role, studentDetails, teacherDetails } = body;

    if (!email || !password || !fullName || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, role: role }
    });

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 });
    }

    // 2. Insert into profiles with the specific role
    const profileData: any = {
      id: authData.user.id,
      full_name: fullName,
      role: role
    };

    if (role === 'siswa' && studentDetails) {
      profileData.student_details = studentDetails;
    } else if (role === 'guru_bk' && teacherDetails) {
      // Assuming you might add teacher_details column later, 
      // or we can store it in metadata. For now let's use a generic 'metadata' if it exists, 
      // or just assume teacher_details JSONB will be created by the user.
      profileData.teacher_details = teacherDetails;
    }

    const { error: profileError } = await supabaseAdmin.from('profiles').upsert(profileData);

    if (profileError) {
      // Cleanup auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      return NextResponse.json({ error: `Failed to create profile: ${profileError.message}` }, { status: 500 });
    }

    return NextResponse.json({ success: true, user: authData.user }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
