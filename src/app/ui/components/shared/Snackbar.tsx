import AppColor from "@/lib/config/AppColors";
import { Snackbar } from "@mui/material";
import { CheckCircle, AlertCircle, Info, X, TriangleAlert } from "lucide-react";

// export const SimpleImpressiveSnackbar = ({ snackbar, setSnackbar }) => {
//   const handleClose = () => setSnackbar((p) => ({ ...p, open: false }));

//   const variants = {
//     success: {
//       icon: <CheckCircle className="w-5 h-5 text-green-500" strokeWidth={3}/>,
//       bg: "bg-emerald-50 border-emerald-100",
//       bar: "bg-green-500"
//     },
//     error: {
//       icon: <AlertCircle className="w-5 h-5 text-red-500" strokeWidth={3}/>,
//       bg: "bg-rose-50 border-rose-100",
//       bar: "bg-red-500"
//     },
//     info: {
//       icon: <Info className="w-5 h-5 text-blue-500" strokeWidth={3}/>,
//       bg: "bg-sky-50 border-sky-100",
//       bar: "bg-blue-500"
//     },
//   };

//   const style = variants[snackbar.severity] || variants.info;

//   return (
//     <Snackbar
//       open={snackbar.open}
//       autoHideDuration={4000}
//       onClose={handleClose}
//       anchorOrigin={{ vertical: "top", horizontal: "center" }}
//     >
//       <div className={`relative flex items-center gap-3 px-4 py-3 min-w-[100px] rounded-xl border shadow-2xl overflow-hidden ${style.bg} animate-in fade-in slide-in-from-top-2`}>

//         {/* Icon & Message */}
//         {style.icon}
//         <p className="text-sm font-semibold text-gray-800 flex-grow">
//           {snackbar.message}
//         </p>

//         {/* Close Button */}
//         <button onClick={handleClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
//           <X className="w-4 h-4 text-gray-400" />
//         </button>

//         {/* Progress Bar (Pure CSS Animation) */}
//         {snackbar.open && (
//           <div
//             className={`absolute bottom-0 left-0 h-1 ${style.bar}`}
//             style={{
//               animation: 'shrink 4000ms linear forwards'
//             }}
//           />
//         )}

//         <style jsx>{`
//           @keyframes shrink {
//             from { width: 100%; }
//             to { width: 0%; }
//           }
//         `}</style>
//       </div>
//     </Snackbar>
//   );
// };

export const SimpleImpressiveSnackbar = ({ snackbar, setSnackbar }) => {
  const handleClose = () => setSnackbar((p) => ({ ...p, open: false }));

  const variants = {
    success: {
      icon: (
        <CheckCircle
          className="w-5 h-5"
          style={{ color: AppColor.success }}
          strokeWidth={3}
        />
      ),
      textStyle: { color: AppColor.onSuccess },
      bgStyle: {
        backgroundColor: AppColor.successBg,
        borderColor: AppColor.success,
      },
      barStyle: { backgroundColor: AppColor.success },
    },

    error: {
      icon: (
        <AlertCircle
          className="w-5 h-5"
          style={{ color: AppColor.error }}
          strokeWidth={3}
        />
      ),
      textStyle: { color: AppColor.onError },
      bgStyle: {
        backgroundColor: AppColor.errorBg, // ✅ fixed typo
        borderColor: AppColor.error,
      },
      barStyle: { backgroundColor: AppColor.error },
    },

    info: {
      icon: (
        <Info
          className="w-5 h-5"
          style={{ color: AppColor.info }}
          strokeWidth={3}
        />
      ),
      textStyle: { color: AppColor.onInfo },
      bgStyle: {
        backgroundColor: AppColor.infoBg,
        borderColor: AppColor.info,
      },
      barStyle: { backgroundColor: AppColor.info },
    },

    warning: {
      icon: (
        <TriangleAlert
          className="w-5 h-5"
          style={{ color: AppColor.warning }}
          strokeWidth={3}
        />
      ),
      textStyle: { color: AppColor.onWarning },
      bgStyle: {
        backgroundColor: AppColor.warningBg,
        borderColor: AppColor.warning,
      },
      barStyle: { backgroundColor: AppColor.warning },
    },
  };

  const style = variants[snackbar?.severity] || variants.info;

  return (
    <Snackbar
      open={snackbar?.open}
      autoHideDuration={4000}
      onClose={handleClose}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
    >
      <div
        className="relative flex items-center gap-3 px-4 py-3 min-w-[100px] rounded-xl border shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2"
        style={style.bgStyle}
      >
        {style.icon}

        <p className="text-sm font-semibold flex-grow" style={style.textStyle}>
          {snackbar?.message}
        </p>

        <button
          onClick={handleClose}
          className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>

        {snackbar?.open && (
          <div
            className="absolute bottom-0 left-0 h-1"
            style={{
              ...style.barStyle, // ✅ correct bar color
              animation: "shrink 4000ms linear forwards",
              width: "100%",
            }}
          />
        )}

        <style jsx>{`
          @keyframes shrink {
            from {
              width: 100%;
            }
            to {
              width: 0%;
            }
          }
        `}</style>
      </div>
    </Snackbar>
  );
};
