import { getPublicConfig } from "@/lib/config";

export function GET() {
  return Response.json(getPublicConfig());
}

