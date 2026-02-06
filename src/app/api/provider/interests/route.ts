import { createServerSupabaseClient } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const updateInterestsSchema = z.object({
  categories: z.array(z.string()),
  cities: z.array(z.string()),
});

export async function PUT(request: Request) {
  try {
    const supabase = createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { categories, cities } = updateInterestsSchema.parse(body);

    const { error } = await supabase
      .from('profiles')
      .update({
        interested_categories: categories,
        interested_cities: cities,
      })
      .eq('id', user.id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }
    console.error('Error updating interests:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

