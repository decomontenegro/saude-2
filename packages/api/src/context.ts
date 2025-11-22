import { prisma, type User } from '@health-med/db';
import { createClient } from '@supabase/supabase-js';

export interface Context {
  prisma: typeof prisma;
  user: User | null;
  session: {
    user: { id: string; email: string } | null;
  };
}

// Initialize Supabase client for token verification
const getSupabaseAdmin = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.warn('⚠️ Supabase credentials not configured - auth will not work');
    return null;
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};

export async function createContext({
  req,
}: {
  req?: { headers: { authorization?: string } };
}): Promise<Context> {
  let user: User | null = null;
  let sessionUser: { id: string; email: string } | null = null;

  if (req?.headers.authorization) {
    try {
      const token = req.headers.authorization.replace('Bearer ', '');

      // DEV MODE: Check for dev token
      if (token === 'dev-token' && process.env.NODE_ENV !== 'production') {
        console.log('🔧 Dev mode token detected - creating mock user');

        // Return or create a dev user
        user = await prisma.user.findFirst({
          where: { email: 'dev@test.com' },
        });

        if (!user) {
          // Create dev user if doesn't exist
          user = await prisma.user.create({
            data: {
              id: 'dev-user-123',
              email: 'dev@test.com',
              name: 'Dev User',
              plan: 'premium', // Give dev user premium for testing
              interfaceMode: 'default',
            },
          });
          console.log('✅ Created dev user:', user.email);
        } else {
          console.log('✅ Using existing dev user:', user.email);
        }

        sessionUser = {
          id: user.id,
          email: user.email,
        };

        return {
          prisma,
          user,
          session: { user: sessionUser },
        };
      }

      // PRODUCTION: Verify JWT token with Supabase
      const supabase = getSupabaseAdmin();

      if (supabase) {
        const {
          data: { user: authUser },
          error,
        } = await supabase.auth.getUser(token);

        if (error) {
          console.error('Error verifying Supabase token:', error.message);
        } else if (authUser) {
          // Token is valid, fetch user from database
          user = await prisma.user.findUnique({
            where: { id: authUser.id },
          });

          if (!user) {
            // User exists in Supabase Auth but not in our database
            // This should be handled by the trigger, but as a fallback:
            console.warn('User exists in auth but not in database:', authUser.id);

            // Create user record
            user = await prisma.user.create({
              data: {
                id: authUser.id,
                email: authUser.email!,
                name: authUser.user_metadata?.name || authUser.email!.split('@')[0],
                photoUrl: authUser.user_metadata?.avatar_url,
              },
            });

            // Create associated records
            await Promise.all([
              prisma.usageLimit.create({
                data: { userId: user.id },
              }),
              prisma.userStreak.create({
                data: { userId: user.id },
              }),
            ]);

            console.log('✅ Created user record for auth user:', user.email);
          }

          sessionUser = {
            id: authUser.id,
            email: authUser.email!,
          };

          console.log('✅ Authenticated user:', user.email);
        }
      }
    } catch (error) {
      console.error('Error in createContext:', error);
      // Return null user if verification fails
    }
  }

  return {
    prisma,
    user,
    session: { user: sessionUser },
  };
}
