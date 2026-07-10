import { getUser } from "@/lib/auth/dal";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const user = await getUser();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-2xl font-bold">Welcome, {user?.email}</h1>
      <form action={logoutAction}>
        <Button type="submit" variant="outline">
          Logout
        </Button>
      </form>
    </div>
  );
}
