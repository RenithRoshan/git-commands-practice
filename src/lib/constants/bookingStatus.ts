// import { AlertCircle, AlertTriangle, Calendar, CheckCircle, Clock, FileText, LogOut, Phone, Users, XCircle } from "lucide-react";

// export const getStatusInfo = (status: string) => {
//   const normalized = (status || '').toUpperCase();

//   switch (normalized) {
//     case 'DR':
//       return { text: 'Draft', color: 'bg-blue-100 text-blue-800', icon: FileText };
//     case 'BO':
//       return { text: 'Booked', color: 'bg-purple-100 text-purple-800', icon: Calendar };
//     case 'CL':
//       return { text: 'Call', color: 'bg-indigo-100 text-indigo-800', icon: Phone };
//     case 'SE':
//       return { text: 'Serving', color: 'bg-teal-100 text-teal-800', icon: Users };
//     case 'QU':
//       return { text: 'Queued', color: 'bg-blue-100 text-blue-800', icon: Clock };
//     case 'PE':
//       return { text: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock };
//     case 'CO':
//       return { text: 'Completed', color: 'bg-green-100 text-green-800', icon: CheckCircle };
//     case 'MI':
//       return { text: 'Missed', color: 'bg-orange-100 text-orange-800', icon: AlertTriangle };
//     case 'DC':
//       return { text: 'Declined', color: 'bg-red-100 text-red-800', icon: AlertCircle };
//     case 'LE':
//       return { text: 'Left', color: 'bg-gray-100 text-gray-700', icon: LogOut };
//     case 'CA':
//       return { text: 'Cancelled', color: 'bg-red-100 text-red-800', icon: XCircle };
//     case '':
//       return { text: '', color: 'bg-transparent text-transparent', icon: null };
//     default:
//       return { text: normalized, color: 'bg-gray-100 text-gray-800', icon: Clock };
//   }
// };

// const TERMINAL_STATUSES = new Set([
//   'CO', 
//   'MI', 
//   'DC', 
//   'LE', 
//   'CA', 
// ]);

// export const isTerminalStatus = (status?: string): boolean => {
//   const normalized = (status || '').toUpperCase();
//   return TERMINAL_STATUSES.has(normalized);
// };