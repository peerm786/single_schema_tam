import { redirect } from "next/navigation";
import MessageSchemaDetail from "../../messagemaster/[tamms_id]/_components/MessageSchemaDetail";

export default async function Page({ params }: { params: Promise<{ tamms_id: string }> }) {
  const { tamms_id } = await params;
  if(!tamms_id){
    redirect("/manager/messagemaster");
  }
  return <MessageSchemaDetail schemaId={tamms_id} />;
}
