import Navbar from "@/components/Navbar";
import { HelpCircle } from "lucide-react";

const faqs = [
  { q: "How do I track my order?", a: "Go to My Orders section in your profile to see live status of all your orders." },
  { q: "What is the return policy?", a: "Most products can be returned within 7 days of delivery. Check the product page for specific return eligibility." },
  { q: "How do I become a seller?", a: "Sign up with the Seller role and enter the seller code provided by the admin." },
  { q: "How do payments work?", a: "We support secure online payments. All transactions are encrypted and safe." },
  { q: "How can I contact support?", a: "Reach out to us via the contact email listed in the footer for any queries." },
];

export default function FAQsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600">
            <HelpCircle className="size-8" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Frequently Asked Questions</h1>
        </div>

        <div className="space-y-4">
          {faqs.map((item, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
              <h3 className="font-bold text-slate-800 mb-2">{item.q}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}