import { Suspense } from "react";
import { onBoardUser } from "@/features/auth/action";

async function UserOnboarding() {
  const result = await onBoardUser();

  if (!result.success) {
    console.error(result.code, result.message);
    return null;
  }

  console.log(result.data.id);
  return null;
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <UserOnboarding />
      </Suspense>
      {children}
    </>
  );
}
