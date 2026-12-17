'use client';

import Image from "@/app/ui/components/FallbackImage";
import { Star, MapPin, Phone, Heart, CheckCircle2 } from 'lucide-react';
import { BizCardModel } from '@/types/BizCardModel';
import Link from 'next/link';

interface SearchCardListProps {
  result: BizCardModel;
}

export default function SearchCardList({ result }: SearchCardListProps) {
  return (
    <Link href={`/${result.slugName}`}className="flex bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-200 relative">
      {/* Image Section */}
      <div className="relative w-48 h-48 flex-shrink-0">
        <Image
          src={result.qlogo || '/assets/images/default-biz.jpg'}
          alt={result.name}
          width={200}
          height={200}
          className="w-full h-full object-cover"
        />
        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full ${
              true ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
            }`}
          >
            {true ? 'OPEN' : 'CLOSED'}
          </span>
        </div>
        {true && (
          <div className="absolute bottom-3 left-3 bg-amber-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
            Featured
          </div>
        )}
      </div>

      {/* Details Section */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center mb-1">
            <h3 className="text-lg font-semibold">{result.name}</h3>
            <CheckCircle2 className="ml-2 text-green-500" size={16} />
          </div>
          <p className="text-gray-600 text-sm mb-3">
            {result.description || 'Find the best services near you.'}
          </p>
          <div className="flex flex-wrap gap-3 text-sm text-gray-700 mb-2">
            <div className="flex items-center gap-1">
              <MapPin size={14} /> { 'Unknown'}
            </div>
            <div className="flex items-center gap-1">
              <Phone size={14} /> { '+91 98765 43210'}
            </div>
          </div>
        </div>

        {/* Footer Section */}
        <div className="flex items-center justify-between">
          <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
            {'General'}
          </span>
          <div className="flex items-center text-yellow-500 text-sm font-medium">
            <Star size={14} className="mr-1" />
            {'4.5'}{' '}
            <span className="text-gray-600 ml-1">
              ({32} reviews)
            </span>
          </div>
        </div>
      </div>

      {/* Wishlist Icon */}
      <div className="absolute top-3 right-3 bg-white p-2 rounded-full shadow-sm">
        <Heart size={16} className="text-gray-600" />
      </div>
    </Link>
  );
}
