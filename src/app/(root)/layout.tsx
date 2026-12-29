import { Suspense } from "react";
import { onBoardUser } from "@/features/auth/action";

async function UserOnboarding() {
  const result = await onBoardUser();

  if (!result.success) {
   
    return null;
  }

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
