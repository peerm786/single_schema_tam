import { Suspense } from "react";
import MessageMasterLayoutContent from "./_components/MessageMasterLayoutContent";
import Loading from "./loading";

export default function MessageSetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MessageMasterLayoutContent>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </MessageMasterLayoutContent>
  );
}
