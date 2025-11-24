// src/components/ProductCard.tsx

import Image from "next/image";
import { Star } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface ProductCardProps {
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  sale?: {
    isSale: boolean;
    salePrice?: number;
    badgeText?: string;
  };
}

const Rating = ({
  rating,
  reviewCount,
}: {
  rating: number;
  reviewCount: number;
}) => {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i < Math.floor(rating)
              ? "text-yellow-400 fill-yellow-400"
              : "text-gray-300"
          }`}
        />
      ))}
      <span className="text-xs text-muted-foreground ml-1">
        ({reviewCount})
      </span>
    </div>
  );
};

export function ProductDemoCard({
  name,
  category,
  price,
  imageUrl,
  rating,
  reviewCount,
  sale,
}: ProductCardProps) {
  return (
    <Card className="w-full max-w-sm flex flex-col overflow-hidden">
      <CardHeader className="pb-2">
        <CardDescription>{category}</CardDescription>
        <CardTitle className="text-xl font-bold">{name}</CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        {/* === MODIFICATIONS START HERE === */}
        {/* We give the container a fixed height and center the image inside */}
        <div className="relative h-60 w-full">
          <Image
            alt={name}
            // Use 'fill' to make the image responsive within the container
            fill
            // Change 'object-cover' to 'object-contain' to show the full image
            className="object-contain"
            src="/images/1.png"
            // The 'sizes' prop is important for performance with fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {sale?.isSale && (
            <Badge variant="destructive" className="absolute top-2 left-2">
              {sale.badgeText || "SALE"}
            </Badge>
          )}
        </div>
        {/* === MODIFICATIONS END HERE === */}
      </CardContent>

      <div className="flex-grow p-6 pb-2">
        <Rating rating={rating} reviewCount={reviewCount} />
      </div>

      <CardFooter className="flex justify-between items-center">
        <div>
          {sale?.isSale && sale.salePrice ? (
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">
                ${sale.salePrice.toFixed(2)}
              </span>
              <span className="text-md text-muted-foreground line-through">
                ${price.toFixed(2)}
              </span>
            </div>
          ) : (
            <span className="text-2xl font-bold">${price.toFixed(2)}</span>
          )}
        </div>
        <Button size="sm">Add to Cart</Button>
      </CardFooter>
    </Card>
  );
}
