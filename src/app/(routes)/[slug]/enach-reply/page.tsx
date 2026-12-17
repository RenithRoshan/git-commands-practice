import EnachReplyView from "./EnachReplyView";

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ payload?: string }>;
}) {
  const { slug } = await params;
  const { payload } = await searchParams;

  if (!payload) {
    return <div>Invalid payload</div>;
  }

  let decoded;

  try {
    decoded = JSON.parse(Buffer.from(payload, "base64").toString("utf-8"));
  } catch {
    return <div>Invalid payload</div>;
  }

  return <EnachReplyView data={decoded} slug={slug}/>;
}
