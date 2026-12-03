import Image from "next/image";
import Avatar from "@/components/ui/avatar";
import RiotIdTag from "@/components/ui/riot-id-tag";

interface MiniIdentityProps {
  name: string;
  tag: string;
  iconSrc: string;
  rank?: { label: string; lp: number; emblemSrc: string };
}

/** Who you're looking at, small: the portrait, then the name and rank as the bar's width allows. */
const MiniIdentity = ({ name, tag, iconSrc, rank }: MiniIdentityProps) => (
  <div className="flex h-8 shrink-0 items-center gap-3 pr-4 shadow-[inset_-1px_0_0_var(--line)] @2xl:pr-5">
    <Avatar src={iconSrc} name={`${name}'s icon`} size={32} />
    <b
      translate="no"
      className="hidden font-display text-body leading-none font-black tracking-display whitespace-nowrap font-expanded @2xl:inline"
    >
      {name}
      <RiotIdTag tag={tag} className="ml-1" />
    </b>
    {rank ? (
      <span className="hidden items-center gap-1.5 text-xs font-semibold whitespace-nowrap text-ink-muted @4xl:inline-flex">
        <Image src={rank.emblemSrc} alt="" width={24} height={24} className="size-6 object-contain" />
        {rank.label}
        <em className="font-mono text-data-sm text-champ not-italic">{rank.lp} LP</em>
      </span>
    ) : null}
  </div>
);

export default MiniIdentity;
