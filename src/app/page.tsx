import { getCurrentUser } from "@/actions/users/get-current-user";
import { LoginCard } from "@/components/auth/login-card";
import { UserWelcome } from "@/components/auth/user-welcome";

export default async function Home() {
  const currentUser = await getCurrentUser();

  return (
    <div
      className={`flex flex-1 items-center justify-center font-sans dark:bg-black ${
        currentUser ? "bg-zinc-50" : "bg-brand-20/40"
      }`}
    >
      <main className="flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-10 sm:px-16 sm:py-32">
        {currentUser ? <UserWelcome user={currentUser} /> : <LoginCard />}
      </main>
    </div>
  );
}
