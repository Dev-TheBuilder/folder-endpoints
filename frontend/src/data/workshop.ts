// Mock contents of the Workshop repository until it is wired to the backend.
import { versions } from "../components/VersionHistory";

export type ItemType = "Folder" | "TXT" | "PDF" | "DOCX" | "PPTX";

export type RepositoryItem = {
  id: string;
  name: string;
  type: ItemType;
  /** Folder this item is in; null for the repository root. */
  parentId: string | null;
  sizeBytes?: number;
  version?: number;
  updatedBy: string;
  updatedAt: string;
  /** Page for the file, when one exists. */
  path?: string;
};

export const workshopRepository = {
  name: "Workshop",
  description: "Event proposals, schedules and planning documents for the workshop.",
  path: "/repositories/workshop",
};

export const EVENT_PROPOSAL_PATH = "/repositories/workshop/files/event-proposal";

const currentProposal = versions.find((version) => version.current) ?? versions[0];

export const workshopItems: RepositoryItem[] = [
  {
    id: "planning",
    name: "Planning",
    type: "Folder",
    parentId: null,
    updatedBy: "Alex",
    updatedAt: "Yesterday, 6:10 PM",
  },
  {
    id: "event-proposal",
    name: "Event Proposal.txt",
    type: "TXT",
    parentId: null,
    sizeBytes: 2_048,
    version: currentProposal.version,
    updatedBy: currentProposal.uploader,
    updatedAt: "Today, 4:17 PM",
    path: EVENT_PROPOSAL_PATH,
  },
  {
    id: "agenda",
    name: "Agenda.pdf",
    type: "PDF",
    parentId: null,
    sizeBytes: 32_768,
    version: 1,
    updatedBy: "Sam",
    updatedAt: "Today, 11:06 AM",
  },
  {
    id: "venue-checklist",
    name: "Venue Checklist.txt",
    type: "TXT",
    parentId: "planning",
    sizeBytes: 1_024,
    version: 1,
    updatedBy: "Alex",
    updatedAt: "Yesterday, 6:10 PM",
  },
];

/** Files only (no folders), for search and counts elsewhere. */
export const files = workshopItems.filter((item) => item.type !== "Folder");

export function formatSize(bytes?: number): string {
  if (bytes === undefined) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
