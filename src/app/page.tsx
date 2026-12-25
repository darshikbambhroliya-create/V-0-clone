import { ModeToggle } from "@/components/ui/mode-toggle";
import { UserButton } from "@clerk/nextjs";
import { currentUser } from "@clerk/nextjs/server";
import Image from "next/image";
import { Suspense } from "react";



export default  function Home() {
  
  return (
  <div>
    Hello world
 <UserButton/>
  </div>
  );
}
