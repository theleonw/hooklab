import { withSupabase } from 'npm:@supabase/server@1';

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    if (req.method !== 'POST') return Response.json({ error: 'invalid_input' }, { status: 405 });

    // The id comes from the verified session, so a user can only delete their own account.
    const userId = ctx.userClaims?.id;
    if (!userId) return Response.json({ error: 'server_error' }, { status: 500 });

    // Ideas and usage rows are removed too, through "on delete cascade".
    const { error } = await ctx.supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) {
      console.error('delete-account failed', error.message);
      return Response.json({ error: 'server_error' }, { status: 500 });
    }
    return Response.json({ deleted: true });
  }),
};
