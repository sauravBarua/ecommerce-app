import { Button } from "@/components/ui/button";
import Image from "next/image";

const SaleSection = () => {
  return (
    <section
      className="overflow-hidden w-full"
      style={{ backgroundColor: "#FFFFFF" }}
    >
      <div className="w-[80%] mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[500px]">
          {/* Content */}
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="text-lg font-medium" style={{ color: "#717171" }}>
                10% off
              </div>
              <h1
                className="text-6xl lg:text-7xl font-light uppercase tracking-wider leading-tight"
                style={{ color: "#212529" }}
              >
                NEW YEAR SALE
              </h1>
            </div>
            <div className="pt-4">
              <Button
                className="px-8 py-3 text-sm font-medium uppercase tracking-wider text-white"
                style={{ backgroundColor: "#212529" }}
              >
                SHOP SALE
              </Button>
            </div>{" "}
          </div>{" "}
          {/* Product Image */}
          <div className="flex justify-center items-center">
            <div className="relative w-full max-w-2xl">
              <Image
                src="/images/single-image1.png"
                alt="Featured Product"
                width={600}
                height={600}
                className="object-contain drop-shadow-2xl w-full h-auto"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SaleSection;
