import { ReactNode } from "react";
import { CartProvider } from "@/context/cart_context";
import PerfLogger from "@/lib/components/PerfLogger";
import { AuthProvider } from "@/context/AuthContext";
interface Props {
  children: ReactNode;
}

export default function Provider({ children }: Props) {
  return (
    <>
   
      <PerfLogger label="Session Provider Initialization" />
      <AuthProvider>
      
        <CartProvider>{children} </CartProvider>
      </AuthProvider>
      <PerfLogger label="Session Provider Initialization" isEndEvent={true} />
    </>
  );
}
