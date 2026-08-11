"use client"

import { useState, useEffect } from "react";

export default function BannerSlider() {
  const banners = [
    { src: "/welcomebanner.png", link: null },
    { src: "/sellerbanner.png", link: "https://swiftcart-seller.vercel.app/dashboard/orders" },
    { src: "/deliverybanner.png", link: "https://swiftcart-delivery-plum.vercel.app/login" },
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
      <div className="relative w-full aspect-[3/2] sm:aspect-[21/6] overflow-hidden rounded-2xl bg-gray-100">
        <div
          className="flex w-full h-full transition-transform ease-out duration-700"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {banners.map((banner, index) => {
            if (banner.link) {
              return (
                <a
                  key={index}
                  href={banner.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-full flex-shrink-0 block"
                >
                  <img
                    src={banner.src}
                    alt={`Banner ${index + 1}`}
                    className="w-full h-full object-contain"
                  />
                </a>
              );
            }
            return (
              <img
                key={index}
                src={banner.src}
                alt={`Banner ${index + 1}`}
                className="w-full h-full flex-shrink-0 object-contain"
              />
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-3 sm:bottom-6 left-0 right-0 flex justify-center gap-2">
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
