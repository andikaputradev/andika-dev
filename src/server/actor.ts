export interface Actor {
  id: string;
  sessionId: string | null;
  kind: 'owner' | 'system';
  ipHash: string | null;
}

export function systemActor(name: string): Actor {
  return { id: `system:${name}`, sessionId: null, kind: 'system', ipHash: null };
}
