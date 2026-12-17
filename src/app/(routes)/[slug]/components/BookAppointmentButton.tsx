"use client";
import { Fragment, useEffect, useState } from "react";
import { ButtonWithIcon } from "../../../ui/components/ButtonWithIcon";
import { BizInfo } from "@/types/BizInfo";
import { Badge } from "@mui/material";
import { useCart } from "@/context/cart_context";
import CartDialog from "@/app/(routes)/[slug]/components/CartDialog";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CartBadgeIcon } from "@/app/ui/components/icons/Icons";
import AppColor from "@/lib/config/AppColors";
import { Dialog, Transition } from "@headlessui/react";
import { ShoppingBagIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { usePathname } from "next/navigation";

export const BookAppointmentButton = ({ bizData }: { bizData: BizInfo }) => {
  const cartService = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [shouldOpenAfterLogin, setShouldOpenAfterLogin] = useState(false);

  const isMobile = useMediaQuery(breakpoints.mobile);

  const [isOpen, setIsOpen] = useState<boolean>(false);

  const { isAuthenticated, openLogin } = useAuth();
  const [emptyCartDialogOpen, setEmptyCartDialogOpen] = useState(false);
  useEffect(() => {
    if (isAuthenticated && shouldOpenAfterLogin && cartService.hasItemsInCurrentCart()) {
      navigateToBookingForm();
      setShouldOpenAfterLogin(false);
    }
  }, [shouldOpenAfterLogin]);

  const handleBookNow = () => {
    if (!cartService.hasItemsInCurrentCart()) {
      setEmptyCartDialogOpen(true);
      return;
    }

    navigateToBookingForm();
  };


  function navigateToBookingForm() {
    if (isMobile) router.push(`${bizData.slug}/cart`);
    else setIsOpen(true);
  }

 const isOnCartPage = pathname.endsWith("/cart");

  if (isOnCartPage) {
    return null;
  }

  return (
    <>
      <div className="relative inline-block pt-0.5">
        <ButtonWithIcon
          className="iconButton btn-shimmer btn-border-remove"
          colorScheme={bizData.business.profile.colorScheme}
          icon={
            <Badge
              badgeContent={cartService.items.length}
              color="primary"
              anchorOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              sx={{
              "& .MuiBadge-badge": {
                fontWeight: 600,
                minWidth: 20,
                height: 20,
                fontSize: "0.9rem",
                top: 6,
                right: 2,
              },
            }}
            >
              <CartBadgeIcon
                iconColor={bizData.business.profile.colorScheme.primary}
              />
            </Badge>
          }
          label={"Book"}
          onClick={handleBookNow}
          labelColor={AppColor.white}
        />
       {isOpen && <CartDialog
          bizId={bizData.bizId}
          countryCode={bizData.business.addressCountry}
          open={isOpen}
          onClose={() => setIsOpen(false)}
          enqSpecific={false}
          slugName={bizData.slugName || bizData.slug}
          colorScheme={bizData.business.profile.colorScheme}
          canBook={bizData.allowBooking}
          requiresPayment={bizData.features?.requiresPayment ?? true}
        />}
      </div>

      <Transition appear show={emptyCartDialogOpen} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => setIsOpen(false)}
        >
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-40" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-8 text-left align-middle shadow-2xl transition-all">
                  <button
                    onClick={() => setEmptyCartDialogOpen(false)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>

                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-lighter mb-6">
                    <ShoppingBagIcon className="h-10 w-10 text-white" />
                  </div>

                  <Dialog.Title
                    as="h3"
                    className="text-2xl font-bold text-center text-gray-900"
                  >
                    Your cart is empty
                  </Dialog.Title>

                  <div className="mt-4">
                    <p className="text-center text-gray-600">
                      You haven’t added any services or packages yet. Start
                      exploring and create your perfect booking!
                    </p>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
};
