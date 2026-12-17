'use client';
import { ColorScheme } from '@/types/BizInfo';
import { ImgContainer } from './ImgContainer';
import { CartItem } from '@/context/cart_context';

interface CartItemProps {
    item: CartItem, 
    isLastPosition: boolean,
    colorScheme: ColorScheme
    onRemoveClick: ()=> void;
  }

export const CartItemClient =({ item, isLastPosition,colorScheme, onRemoveClick}: CartItemProps) => {   

    return (
        <div className="flex flex-col items-start justify-start px-4">
        <div className="flex justify-between items-center content-center w-full">
          <div className="flex flex-row items-center justify-start">
            <div className="flex mx-1 my-1  h-[28px] w-[28px]  border-[0.5px] rounded-md">
              <ImgContainer
                src={''}
                alt={item.name}
                imgClassName="h-full w-full"
                className="overflow-hidden h-[26px] w-[26px] rounded-md"
                placeHolderStr={item.name.substring(0, 1)}
                color={`${colorScheme.primary}`}
                borderColor={undefined} backgroundColor={undefined} />
            </div>
            <p key={item.id}
                className="my-1 mx-1 hover:bg-zinc-300 hover:text-zinc-500 py-1 line-clamp-2 leading-4 text-black text-[14px] md:text-[16px] font-normal"
            >{item.name}</p>
          </div>

          
            <div className="flex-row justify-end">
            <button onClick={() => onRemoveClick()}>
              <svg className="mr-1 w-4 h-4 md:w-6 md:h-6 text-red-600 dark:text-red-600" aria-hidden="true" 
              xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                <path stroke="currentColor" strokeLinecap="round" 
                strokeLinejoin="round" strokeWidth="1.5" d="M7.757 12h8.486M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>
              </svg>
            </button>
          </div>
        </div>
          
        {isLastPosition && <div className="mx-1 my-1 inline-block h-[0.1px] w-auto self-stretch bg-gray-200  items-center justify-center"/> }
        </div>
    )
}

export default CartItemClient
