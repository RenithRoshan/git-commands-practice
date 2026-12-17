import { GenericListProps } from '@/lib/utils/helpers';
import React from 'react';


const HorizontalScrollGridView = <T,>({ items, renderItem ,className="grid md:grid-rows-3 lg:grid-rows-2 grid-flow-row md:grid-flow-col gap-4"}: GenericListProps<T>) => {

    return (
        <div className="overflow-x-auto justify-center">
            <div className={`${className} mb-4`}>
                {items.map((item, index) => (
                    <div key={index} >
                        {renderItem(item,index)}
                    </div>
                ))}
            </div>
        </div>
    );
};
export default HorizontalScrollGridView;