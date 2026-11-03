import { OperationPage, type OperationParams } from "@/app/dashboard/operation-page";

export default async function ReturnPage({ searchParams }: {
  searchParams: Promise<OperationParams>;
}) {
  return <OperationPage kind="recibir" params={await searchParams} />;
}
