import { parseISO, format } from "date-fns" 

const DDMMMYYYY = (dateString) => {
  if(dateString == null || dateString.length==0)return "";
  const date = parseISO(dateString)
  return <time dateTime={dateString} suppressHydrationWarning>{format(date, 'dd, MMM yy')}</time>
}

export default DDMMMYYYY
