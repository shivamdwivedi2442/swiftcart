"use client";

import { useState } from "react";
import { submitReview } from "@/actions/reviewActions";
import { Star, Loader2, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";

export default function ReviewSection({ productId, reviews = [] }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) return toast.error("Please select a star rating!");
    if (comment.trim() === "") return toast.error("Please write a comment!");

    setIsSubmitting(true);
    const toastId = toast.loading("Submitting your review...");

    try {
      const res = await submitReview(productId, rating, comment);
      if (res.success) {
        toast.success(res.message, { id: toastId });
        setRating(0);
        setComment("");
      } else {
        toast.error(res.error, { id: toastId });
      }
    } catch (error) {
      toast.error("Failed to submit review.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-16 pt-10 border-t border-slate-100">
      <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-8">
        <MessageSquare className="size-6 text-indigo-600" /> Customer Reviews
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Left Side: Write a Review Form */}
        <div className="md:col-span-5">
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Write a Review</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Interactive Star Selector */}
              <div>
                <label className="text-sm font-semibold text-slate-600 block mb-2">Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star
                        className={`size-8 ${
                          (hoverRating || rating) >= star
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        } transition-colors duration-200`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-600 block mb-2">Your Comment</label>
                <textarea
                  rows="4"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you like or dislike?"
                  className="w-full bg-white p-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-indigo-600 text-white p-3 rounded-xl font-bold hover:bg-indigo-700 transition flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isSubmitting ? <Loader2 className="size-5 animate-spin" /> : "Submit Review"}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Existing Reviews List */}
        <div className="md:col-span-7 space-y-6">
          {reviews.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 rounded-3xl border border-slate-100">
              <Star className="size-12 text-slate-300 mx-auto mb-3" />
              <h4 className="text-lg font-semibold text-slate-700">No reviews yet</h4>
              <p className="text-slate-500">Be the first to review this product!</p>
            </div>
          ) : (
            reviews.map((review, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-slate-800">{review.name}</h4>
                    <p className="text-xs text-slate-500">
                      {new Date(review.createdAt).toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  {/* Display Stars */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`size-4 ${
                          review.rating >= star
                            ? "fill-amber-400 text-amber-400"
                            : "fill-slate-100 text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}