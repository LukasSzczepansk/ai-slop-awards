import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";
import { createHash } from "node:crypto";
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google, GitHub],
  session: { strategy: "jwt" },
  callbacks: {
    jwt({ token, account, profile }) {
      if (account) {
        token.sub = createHash("sha256")
          .update(account.provider + ":" + account.providerAccountId)
          .digest("hex")
          .slice(0, 32);
        token.root =
          account.provider === "google" &&
          profile?.email_verified === true &&
          !!profile.email &&
          profile.email.toLowerCase() ===
            process.env.ADMIN_EMAIL?.toLowerCase();
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      return { ...session, root: !!token.root };
    },
  },
});
