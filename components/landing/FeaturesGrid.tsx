"use client";

import React from 'react';
import { PieChart, TrendingUp, LineChart } from 'lucide-react';

const FeaturesGrid: React.FC = () => {
  return (
    <section className="w-full bg-gray-50 rounded-[40px] py-24 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-gray-900 mb-6">
            Everything you need to stop losing money.
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed">
            Bookify replaces your messy spreadsheets with a single source of truth.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1 */}
          <div className="group bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-default">
            <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center mb-6 text-violet-600">
              <PieChart className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">True Net Profit</h3>
            <p className="text-gray-500 leading-relaxed">
              We subtract COGS, shipping, and refunds automatically. No more manual math at midnight.
            </p>
          </div>

          {/* Card 2 */}
          <div className="group bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-default">
            <div className="w-12 h-12 rounded-xl bg-pink-100 flex items-center justify-center mb-6 text-pink-600">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Ad Spend Sync</h3>
            <p className="text-gray-500 leading-relaxed">
              Direct integration with Facebook & TikTok Ads. See your Marketing Efficiency Ratio (MER) instantly.
            </p>
          </div>

          {/* Card 3 */}
          <div className="group bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-default">
            <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center mb-6 text-orange-600">
              <LineChart className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">AI Forecasting</h3>
            <p className="text-gray-500 leading-relaxed">
              Predict your cash flow for next month based on current ad performance and inventory levels.
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default FeaturesGrid;
