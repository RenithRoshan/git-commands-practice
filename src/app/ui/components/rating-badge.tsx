

export default function RatingBadge({rating}:{rating:string}){
    return (
        <span className="px-1.5 py-0.5 items-center justify-center text-white bg-primary rounded-[0.28rem] text-sm font-semibold btn-shimmer">
          {`${rating} \u2605`}
        </span>
    )
}
