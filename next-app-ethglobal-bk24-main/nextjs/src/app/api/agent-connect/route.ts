// src/app/api/agent-connect/route.ts
import { NextResponse } from 'next/server';

// Placeholder: the Python agents in CDP-AgentKit are not connected to the web app.
export async function POST() {
  return NextResponse.json(
    { success: false, error: 'Agent connection is not implemented' },
    { status: 501 }
  );
}
