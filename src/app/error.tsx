'use client';
import Image from "@/app/ui/components/FallbackImage";
import AppImages from "../lib/config/AppImages";
import Link from "next/link";

export default function Error({ error }: { error: Error }) {
  const env = process.env.NODE_ENV;

  const isProd: boolean = env === "production";

  console.error("Error in Error component:", error);
  console.error("Error stack trace:", error.stack);

  

  return (
    <div className="flex flex-col justify-center items-center h-screen">
      <Image
        className="justify-center"
        src={AppImages.noMasterBiz}
        alt="error image"
        height={200}
        width={400}
      />

      <p>{`${isProd ? error.message : "Oops! Something went wrong!"}`}</p>
      <p className="mt-2 text-sm text-gray-500">
        {`${isProd ? error.stack : "Please try again later."}`}
      </p>  
      {isProd ? (
        <p className="mt-4">{`${"We encountered an error and we've notified our engineering team about it. Sorry for the inconvenience caused."}`}</p>
      ) : null}

      <Link
        href="/"
        className="mt-4 rounded-md bg-blue-500 px-4 py-2 text-sm text-white transition-colors hover:bg-blue-400"
      >
        Go Back
      </Link>
    </div>
  );
}
