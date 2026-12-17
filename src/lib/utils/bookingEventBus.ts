type BookingEventMap = {
  "open-booking-dialog": { campId?: string, slug?: string, canEnqBk?:boolean };
  "open-enquiry-dialog";
  "open-offer-view-dialog": { campId?: string, slug?: string,};
};

type BookingEvent = keyof BookingEventMap;

type BookingEventPayload<T extends BookingEvent = BookingEvent> = {
  event: T;
  data: BookingEventMap[T];
};

const listeners: ((payload: BookingEventPayload) => void)[] = [];
const queuedEvents: BookingEventPayload[] = [];

export const dispatchBookingEvent = <T extends BookingEvent>(
  event: T,
  data?: BookingEventMap[T]
) => {
  const payload: BookingEventPayload<T> = { event, data };
  
  if (listeners.length > 0) {
    listeners.forEach(listener => listener(payload));
  } else {
    queuedEvents.push(payload);
    console.log("Booking event queued:", event, data);
  }
};

export const onBookingEvent = (
  callback: (payload: BookingEventPayload) => void
) => {
  listeners.push(callback);

  if (queuedEvents.length > 0) {
    queuedEvents.forEach(event => callback(event));
    queuedEvents.length = 0;
  }

  return () => {
    const index = listeners.indexOf(callback);
    if (index > -1) listeners.splice(index, 1);
  };
};