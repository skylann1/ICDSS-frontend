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

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, fullName, role, studentDetails, teacherDetails } = body;

    if (!id || !fullName || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const profileData: any = {
      full_name: fullName,
      role: role
    };

    if (role === 'siswa' && studentDetails) {
      profileData.student_details = studentDetails;
    } else if (role === 'guru_bk' && teacherDetails) {
      profileData.teacher_details = teacherDetails;
    }

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update(profileData)
      .eq('id', id);

    if (profileError) {
      return NextResponse.json({ error: `Failed to update profile: ${profileError.message}` }, { status: 500 });
    }

    // Optional: We could also update the auth.users metadata if needed, 
    // but updating profiles is usually sufficient for dashboard display.
    await supabaseAdmin.auth.admin.updateUserById(id, {
      user_metadata: { full_name: fullName, role: role }
    });

    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing user ID' }, { status: 400 });
    }

    // Deleting the auth user automatically deletes the profile if CASCADE is set.
    // If not, we should delete both. But using the admin API to delete auth user is standard.
    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
    
    if (error) {
       return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
