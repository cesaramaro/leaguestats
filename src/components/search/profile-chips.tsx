import Link from "next/link";
import RiotIdTag from "@/components/ui/riot-id-tag";
import type { Region } from "@/lib/riot/regions";
import { formatRiotId, profilePath, type RiotId } from "@/lib/riot/riot-id";

const CHIP_CLASSES =
  "chamfer cut-sm inline-flex h-7 items-center gap-1.5 bg-fill px-2.5 font-sans text-xs font-semibold text-ink-muted no-underline backdrop-blur-glass hover:bg-fill-hover hover:text-ink focus-visible:inset-ring-2 focus-visible:inset-ring-champ focus-visible:outline-none pointer-coarse:h-9";

export interface ProfileChip {
  region: Region;
  riotId: RiotId;
}

interface ProfileChipsProps {
  /** The row's eyebrow ("Recent", "Try"). */
  label: string;
  /** What the row is, for screen readers ("Recent searches"). */
  name: string;
  profiles: ProfileChip[];
  className?: string;
}

/** A row of profiles one tap away, each a chip with the name and its tag. With none, nothing shows. */
const ProfileChips = ({ label, name, profiles, className }: ProfileChipsProps) => {
  if (profiles.length === 0) {
    return null;
  }
  return (
    <nav aria-label={name} className={className}>
      <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
        <li className="mr-1 eyebrow text-shadow-art">{label}</li>
        {profiles.map(({ region, riotId }) => (
          <li key={`${region}/${formatRiotId(riotId)}`}>
            <Link href={profilePath(region, riotId)} className={CHIP_CLASSES}>
              <span translate="no">{riotId.gameName}</span>
              <RiotIdTag tag={riotId.tagLine} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default ProfileChips;
