import { SearchCardGridProps } from "@/app/(routes)/search/components/SearchCardGrid";
import { Avatar } from "./Avatar";
import { Info } from "./Info";

export function Body({ result }: SearchCardGridProps) {
  return (
    <div className="relative pt-[2.6rem] px-3 pb-[1.0rem] block w-full">
      <Avatar result={result} customClass={"absolute w-[60px] h-[60px] grid-avatar"} />
      <Info result={result} viewType="grid" />
    </div>
  ); 
}
