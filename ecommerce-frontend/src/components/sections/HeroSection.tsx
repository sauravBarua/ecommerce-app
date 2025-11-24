"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const HeroSection = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "Your Products Are Great.",
      buttonText: "Shop Product",
      image: "/images/banner-image.png",
    },
    {
      title: "Technology Hack You Won't Get",
      buttonText: "Shop Product",
      image: "/images/banner-image.png",
    },
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, []);
  return (
    <section
      id="billboard"
      className="relative overflow-hidden flex items-center w-full"
      style={{ backgroundColor: "#F3F3F3" }}
    >
      <div className="w-[80%] mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center">
          {" "}
          {/* Content */}
          <div className="space-y-6">
            <h1 className="text-3xl lg:text-5xl font-bold text-gray-900 uppercase leading-tight">
              {slides[currentSlide].title}
            </h1>
            <div>
              <Link href="/shop">
                <Button
                  size="lg"
                  className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 text-base font-medium uppercase tracking-wide rounded-none"
                >
                  {slides[currentSlide].buttonText}
                </Button>
              </Link>
            </div>
          </div>
          {/* Image */}
          <div className="relative">
            <div className="relative h-64 lg:h-80">
              <Image
                src={slides[currentSlide].image}
                alt="Product showcase"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg transition-colors"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-6 w-6 text-gray-700" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 bg-white/80 hover:bg-white rounded-full shadow-lg transition-colors"
        aria-label="Next slide"
      >
        <ChevronRight className="h-6 w-6 text-gray-700" />
      </button>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentSlide ? "bg-gray-900" : "bg-gray-400"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSection;
