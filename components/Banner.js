"use client"

import { useState, useEffect } from "react";

export default function BannerSlider() {
  const banners = [
    "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?q=80&w=2070",
    "https://images.unsplash.com/photo-1607082349566-187342175e2f?q=80&w=2070",
    "https://images.unsplash.com/photo-1607082350899-7e105aa886ae?q=80&w=2070",
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === banners.length - 1 ? 0 : prevIndex + 1
      );
    }, 3000);

    return () => clearInterval(slideInterval);
  }, [banners.length]);

  const goToSlide = (slideIndex) => {
    setCurrentIndex(slideIndex);
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto px-1 py-2 group">
      
      {/* Main Image Container */}
      <div className="relative w-full overflow-hidden rounded-2xl">
        <div
          className="flex w-50 h-full transition-transform ease-out duration-700"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {banners.map((banner, index) => (
            <img
              key={index}
              src={banner}
              alt={`Banner ${index + 1}`}
              className="w-full h-full object-cover "
            />
          ))}
        </div>
      </div>

      {/* Dash Indicators */}
      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-2">
        {banners.map((_, slideIndex) => (
          <div
            key={slideIndex}
            onClick={() => goToSlide(slideIndex)}
            className={`transition-all ease-in-out duration-300 cursor-pointer rounded-full 
              ${currentIndex === slideIndex 
                ? "w-8 h-1.5 bg-black"
                : "w-4 h-1.5 bg-gray-300 hover:bg-gray-400"
              }`}
          ></div>
        ))}
      </div>
      
    </div>
  );
}