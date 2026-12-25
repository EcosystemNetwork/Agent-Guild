export interface AgentCapability {
  id: string;
  name: string;
  icon: React.ElementType;
}

export interface AgentLinks {
  twitter?: string;
  telegram?: string;
  youtube?: string;
  website?: string;
}

/** What the create form collects. */
export interface AgentConfig {
  name: string;
  ticker: string;
  behavior: string;
  capabilities: string[];
  avatar: string;
  links: AgentLinks;
}

export interface Agent extends AgentConfig {
  id: string;
  createdAt: string;
}
