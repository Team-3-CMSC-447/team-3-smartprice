import { NextResponse } from "next/server";
import { getIronSession } from "iron-session/edge";
import { sessionOptions } from "@/libs/session";

export async function POST(req: Request) {
  const res = NextResponse.json({ success: true });
  const session = await getIronSession(req, res, sessionOptions);
  session.destroy();
  return res;
}
```

#### Step 5: Create Session Check API Route

**File**: `app/api/session/route.ts`

```typescript
import { NextResponse } from "next/server";
import { getIronSession } from "iron-session/edge";
import { sessionOptions } from "@/libs/session";

export async function GET(req: Request) {
  const res = NextResponse.json({});
  const session = await getIronSession(req, res, sessionOptions);
  
  if (session.user) {
    return NextResponse.json({ user: session.user });
  }
  
  return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
}