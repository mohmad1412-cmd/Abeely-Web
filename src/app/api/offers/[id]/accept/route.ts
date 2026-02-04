import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: offer, error: offerError } = await supabase
      .from('offers')
      .select('*, requests(*)')
      .eq('id', params.id)
      .single();

    if (offerError) throw offerError;

    const requestData = offer.requests as { author_id: string } | null;
    if (!requestData || requestData.author_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await supabase
      .from('offers')
      .update({ status: 'accepted' })
      .eq('id', params.id);

    await supabase
      .from('offers')
      .update({ status: 'rejected' })
      .eq('request_id', offer.request_id)
      .neq('id', params.id)
      .eq('status', 'pending');

    await supabase
      .from('requests')
      .update({ status: 'assigned' })
      .eq('id', offer.request_id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error accepting offer:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
