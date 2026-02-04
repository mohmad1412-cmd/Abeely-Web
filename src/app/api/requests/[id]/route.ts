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
      .select('*')
      .eq('id', params.id)
      .single();

    if (requestError) throw requestError;

    const { data: offers, error: offersError } = await supabase
      .from('offers')
      .select('*')
      .eq('request_id', params.id)
      .order('created_at', { ascending: false });

    if (offersError) throw offersError;

    return NextResponse.json({
      ...requestData,
      offers,
    });
  } catch (error) {
    console.error('Error fetching request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
