export default function SellerDashboard() {
  return (
    // मोबाइल पर कम पैडिंग (p-4) और डेस्कटॉप पर ज्यादा (p-6/p-8)
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-50 min-h-full">
      
      {/* एक छोटा हेडर (ऑप्शनल, पर डैशबोर्ड में अच्छा लगता है) */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Dashboard Overview</h2>
        <p className="text-sm text-slate-500 mt-1">Check your latest sales and views.</p>
      </div>

      {/* मोबाइल पर 1 कॉलम, टैबलेट (sm) और डेस्कटॉप पर 2 कॉलम, गैप भी स्क्रीन के हिसाब से */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        
        {/* Card 1: Total Sales */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center transition-all hover:shadow-md">
          <h3 className="text-slate-500 text-xs sm:text-sm font-medium uppercase tracking-wider">My Total Sales</h3>
          {/* मोबाइल पर टेक्स्ट थोड़ा छोटा (text-2xl) और बड़ी स्क्रीन पर (text-3xl) */}
          <p className="text-2xl sm:text-3xl font-bold text-slate-800 mt-1.5 sm:mt-2">₹45,000</p>
        </div>
        
        {/* Card 2: Product Views */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center transition-all hover:shadow-md">
          <h3 className="text-slate-500 text-xs sm:text-sm font-medium uppercase tracking-wider">Product Views</h3>
          <p className="text-2xl sm:text-3xl font-bold text-indigo-500 mt-1.5 sm:mt-2">12.5k</p>
        </div>
        
      </div>
    </div>
  );
}