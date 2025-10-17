import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdminDashboard from '@/components/admin/AdminDashboard';

export default async function AdminPage() {
  const supabase = await createClient();

  // Check authentication
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect('/login?redirect=/admin');
  }

  // Check if user is admin
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('metadata')
    .eq('id', user.id)
    .single();

  if (!profile || profile.metadata?.role !== 'admin') {
    redirect('/');
  }

  return <AdminDashboard />;
}
