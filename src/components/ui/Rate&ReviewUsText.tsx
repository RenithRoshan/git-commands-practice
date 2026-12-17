export const ReviewUsText = ({
  earnPoints,
  className,
}: {
  earnPoints?: number | null;
  className?: string;
}) => {
  return (
    <div className={`text-center text-amber-900 font-semibold ${className}`}>
      Rate & review us
      {earnPoints && earnPoints > 0 ? (
        <>
          — earn up to
          <span className="font-bold text-green-600">{` ${earnPoints} `}</span>
          points!
        </>
      ) : (
        <> — it helps us serve you better!</>
      )}
    </div>
  );
};
