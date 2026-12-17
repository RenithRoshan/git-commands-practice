"use client";

import { Dialog, DialogContent } from "@mui/material";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AddBusinessForm from "./AddBusinessForm";


export default function AddBizPage() {
  const router = useRouter();
  const [isDesktop, setIsDesktop] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

//   useEffect(() => {
//     setMounted(true);

//     const checkDesktop = () => {
//       setIsDesktop(window.innerWidth >= 1024); 
//     };

//     checkDesktop();
//     window.addEventListener("resize", checkDesktop);
//     return () => window.removeEventListener("resize", checkDesktop);
//   }, []);

  useEffect(() => {
    if (mounted && isDesktop) {
      setDialogOpen(true);
    }
  }, [mounted, isDesktop]);

  const handleClose = () => {
    setDialogOpen(false);
    router.back(); 
  };

 
 
    return (
      <div className="min-h-screen bg-gray-50">
        <AddBusinessForm isFullPage onClose={handleClose} />
      </div>
    );
 
}

