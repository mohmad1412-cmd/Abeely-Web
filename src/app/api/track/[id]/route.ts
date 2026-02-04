import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerSupabaseClient();

    const { data: requestData, error: requestError } = await supabase
      .from('requests')
      .select('id, title, description, categories, location_city, status, budget_min, budget_max, offers_count, created_at, updated_at')
      .eq('id', params.id)
      .single();

    if (requestError) throw requestError;

    const { data: offers, error: offersError } = await supabase
      .from('offers')
      .select('id, provider_name, price, delivery_time, status, created_at')
      .eq('request_id', params.id)
      .order('created_at', { ascending: false });

    if (offersError) throw offersError;

    return NextResponse.json({
      ...requestData,
      offers,
    });
  } catch (error) {
    console.error('Error fetching tracking data:', error);
    return NextResponse.json({ error: 'Not Found' }, { status: 404 });
  }
}
