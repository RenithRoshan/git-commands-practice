import { parseISO, format } from "date-fns" 

const HHMMA = (dateString) => {
  if(dateString == null || dateString.length==0)return "";
  const date = parseISO(dateString)
  return <time dateTime={dateString} suppressHydrationWarning>{format(date, 'hh:mm a')}</time>
}

export default HHMMA
