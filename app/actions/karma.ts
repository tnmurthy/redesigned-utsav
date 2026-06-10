'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

export async function addKarmaPoints(points: number, actionType: string, description: string) {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    console.log('User not authenticated, skipping karma point insertion.');
    return { error: 'Not authenticated' };
  }
  
  // 1. Insert transaction
  const { error: txError } = await supabase
    .from('karma_transactions')
    .insert({
      user_id: user.id,
      points,
      action_type: actionType,
      description
    });
    
  if (txError) return { error: txError.message };
  
  // 2. Increment total points in user_karma
  const { data: profile } = await supabase
    .from('user_karma')
    .select('total_points, current_level')
    .eq('user_id', user.id)
    .single();
    
  if (profile) {
    const newTotal = profile.total_points + points;
    const newLevel = Math.floor(newTotal / 100) + 1; // Example: 1 level per 100 points
    
    await supabase
      .from('user_karma')
      .update({ total_points: newTotal, current_level: newLevel })
      .eq('user_id', user.id);
  } else {
    // Create new profile if it doesn't exist
    await supabase.from('user_karma').insert({
      user_id: user.id,
      total_points: points,
      current_level: 1,
      current_streak: 1,
      longest_streak: 1
    });
  }
  
  revalidatePath('/profile');
  return { success: true };
}
