import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const supabase = createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: offers, error } = await supabase
      .from('offers')
      .select('*')
      .eq('provider_id', user.id);

    if (error) throw error;

    const totalOffers = offers?.length || 0;
    const acceptedOffers = offers?.filter(o => o.status === 'accepted').length || 0;
    const rejectedOffers = offers?.filter(o => o.status === 'rejected').length || 0;
    const pendingOffers = offers?.filter(o => o.status === 'pending').length || 0;
    const completedOffers = offers?.filter(o => o.status === 'completed').length || 0;
    
    const acceptanceRate = totalOffers > 0 
      ? Math.round((acceptedOffers / totalOffers) * 100) 
      : 0;
      
    const totalRevenue = offers
      ?.filter(o => o.status === 'accepted' || o.status === 'completed')
      .reduce((sum, o) => sum + (o.price || 0), 0) || 0;

    return NextResponse.json({
      totalOffers,
      acceptedOffers,
      rejectedOffers,
      pendingOffers,
      completedOffers,
      acceptanceRate,
      totalRevenue,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

