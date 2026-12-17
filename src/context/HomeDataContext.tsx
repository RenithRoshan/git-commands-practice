// "use client";

// import { createContext, useContext, useState, useMemo } from "react";
// import { HomeViewModel } from "@/types/HomeViewModel";

// interface HomeDataContextType {
//   data: HomeViewModel | null;
//   setData: React.Dispatch<React.SetStateAction<HomeViewModel | null>>;
// }

// const HomeDataContext = createContext<HomeDataContextType | undefined>(undefined);

// export const useHomeData = () => {
//   const context = useContext(HomeDataContext);
//   if (!context) throw new Error("useHomeData must be used within a HomeDataProvider");
//   return context;
// };

// export const HomeDataProvider = ({
//   children,
// }: {
//   children: React.ReactNode;
// }) => {
//   const [data, setData] = useState<HomeViewModel | null>();

//   const value = useMemo(() => ({ data, setData }), [data]);

//   return (
//     <HomeDataContext.Provider >
//       {children}
//     </HomeDataContext.Provider>
//   );
// };