import { OperationPage, type OperationParams } from "@/app/dashboard/operation-page";

export default async function HandOutPage({ searchParams }: {
  searchParams: Promise<OperationParams>;
}) {
  return <OperationPage kind="entregar" params={await searchParams} />;
}
