import DeleteButton from "@/app/ui/components/shared/DeleteButton";
import { useCart } from "@/context/cart_context";
import { ImgContainer } from "@/app/ui/components/ImgContainer";
import AppImages from "@/lib/config/AppImages";
import { ColorScheme } from "@/types/BizInfo";

interface SelectedServiceProps {
  onAddMore: () => void;
  reschedSvcDate?: string;
  isLoading?: boolean;
  colorScheme?: ColorScheme;
}

export default function SelectedService({
  onAddMore,
  reschedSvcDate,
  isLoading = false,
  colorScheme,
}: SelectedServiceProps) {
  const { items, removeItem } = useCart();
  const hasItems = items.length > 0;

  const totalDuration = items.reduce((sum, item) => sum + item.duration, 0);

  const isSingleOffer = items.length === 1 && items[0].isOffer;
  const singleOffer = isSingleOffer ? items[0] : null;

  const Loader = () => (
    <div className="flex flex-1 min-h-0 flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      <p className="mt-4 text-sm text-slate-500">Loading services...</p>
    </div>
  );

  return (
    <div
      aria-labelledby="services-heading"
      className="min-h-0 h-full flex flex-col"
    >
      <div className="booking-card h-full flex-1">
        <div className="flex items-start gap-4 mb-4">
          <div className="flex w-full items-center justify-between gap-4">
            <div>
              <p
                id="services-heading"
                className="text-xl font-semibold text-slate-800"
              >
                {hasItems ? "Selected Offer" : "Pick a Service"}
              </p>

              {!isSingleOffer && !singleOffer && (
                <div className="text-sm text-slate-500 mt-1">
                  Total duration, {totalDuration} min
                </div>
              )}
            </div>

            {/* {isSingleOffer && !isLoading && (
              <DeleteButton onDelete={() => removeItem(singleOffer!.id)} />
            )} */}
          </div>
        </div>

        {isLoading && (!hasItems || !isSingleOffer || !singleOffer) ? (
          <Loader />
        ) : (
          <>
            {isSingleOffer && singleOffer && (
              <div className="flex flex-col flex-1 min-h-0 items-center">
                <div className="relative w-full max-w-sm flex flex-col flex-1 min-h-0">
                  <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 flex flex-col flex-1 min-h-0">
                    {/* Image — flex-1 so it fills available space, min-h-0 so it can shrink */}
                    <div className="relative flex-1 min-h-0">
                      <ImgContainer
                        className="w-full h-full"
                        imgClassName="w-full h-full object-cover"
                        src={singleOffer.imageUrl || AppImages.offer}
                        alt={singleOffer.name}
                        placeHolderStr={singleOffer.name
                          .substring(0, 2)
                          .toUpperCase()}
                        color="#3B82F6"
                        backgroundColor="#EBF4FF"
                        borderColor={undefined}
                      />
                    </div>

                    {/* Text info — fixed height, never shrinks */}
                    <div className="flex-shrink-0 p-6 text-center">
                      <h3 className="text-xl font-bold text-slate-800 mb-1.5 line-clamp-2">
                        {singleOffer.name}
                      </h3>
                      <div className="flex flex-row items-center justify-center gap-2">
                        {singleOffer.price && singleOffer.offerPrice && (
                          <p className="text-lg text-gray-500 line-through">
                            ₹{singleOffer.price}
                          </p>
                        )}
                        <p className="text-2xl font-extrabold text-primary">
                          ₹{singleOffer.offerPrice || singleOffer.price}
                        </p>
                      </div>

                      {/* <p className="text-sm text-slate-600 mt-2">
                        ⏱ {singleOffer.duration} minutes
                      </p> */}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {!isSingleOffer && (
              <div className="flex flex-col flex-1 min-h-0 w-full h-full">
                <div className="flex-1 min-h-0 overflow-y-auto space-y-3 mb-4 custom-scrollbar">
                  {/* <div className="h-auto overflow-y-auto space-y-3 mb-4"> */}
                  {items.map((service) => {
                    const bgColor = colorScheme?.primaryBgLight;
                    const onBgcolor = colorScheme?.onPrimaryBg;
                    return (
                      <div
                        key={service.id}
                        className="flex items-center justify-between p-3 bg-blue-50 rounded-md shadow-sm"
                        style={{
                          backgroundColor: bgColor || undefined,
                          color: onBgcolor || undefined,
                        }}
                      >
                        <div>
                          <div
                            className={`font-medium ${
                              !onBgcolor ? "text-slate-800" : ""
                            }`}
                          >
                            {service.name}
                          </div>
                          <div
                            className={`text-xs ${
                              !onBgcolor ? "text-slate-500" : ""
                            }`}
                          >
                            {service.duration} min
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div
                            className={`font-semibold ${
                              !onBgcolor ? "text-slate-800" : ""
                            }`}
                          >
                            {service.price}
                          </div>
                          <DeleteButton
                            onDelete={() => removeItem(service.id)}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div>
                  {!reschedSvcDate && (
                    <button
                      onClick={onAddMore}
                      disabled={isLoading}
                      className={`
                      inline-flex items-center gap-2 px-4 py-3 rounded-lg 
                      text-sm font-medium text-blue-600 bg-blue-50 
                      hover:bg-blue-100 transition
                      disabled:opacity-50 disabled:cursor-not-allowed
                    `}
                      style={{
                        backgroundColor: colorScheme?.primaryBg || undefined,
                        color: colorScheme?.onPrimaryBg || undefined,
                      }}
                    >
                      <span className="text-lg">+</span> ADD MORE SERVICE
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
