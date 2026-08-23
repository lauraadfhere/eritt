'use client';

import { Clock, DollarSign, Shield, Users } from 'lucide-react';

export function ReasonsSection() {
  const reasons = [
    {
      icon: Clock,
      title: 'Fast Access',
      description: 'Connect with doctors in minutes'
    },
    {
      icon: DollarSign,
      title: 'Cost-Effective',
      description: 'Affordable remote consultations'
    },
    {
      icon: Shield,
      title: 'Verified Experts',
      description: 'Licensed healthcare professionals'
    },
    {
      icon: Users,
      title: 'Real Care',
      description: 'Personalized medical guidance'
    },
  ];

  return (
    <section className="w-full py-12 md:py-16 bg-white">
      <div className="container px-4 mx-auto max-w-6xl">
        <div className="mb-8 md:mb-10 text-center">
          <h2 className="text-xl md:text-2xl font-semibold mb-2 text-gray-900">
            Why Choose Scriband?
          </h2>
          <p className="text-sm md:text-base text-gray-500">
            Healthcare made simple and accessible
          </p>
        </div>

        {/* Key Points Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {reasons.map((reason, index) => {
            const Icon = reason.icon;
            return (
              <div key={index} className="flex flex-col items-center text-center">
                {/* Icon Circle */}
                <div 
                  className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center mb-3"
                  style={{ backgroundColor: '#066d8a' }}
                >
                  <Icon className="h-6 w-6 md:h-7 md:w-7 text-white" strokeWidth={1.5} />
                </div>
                
                {/* Title */}
                <h3 className="text-sm md:text-base font-medium text-gray-900 mb-1.5">
                  {reason.title}
                </h3>
                
                {/* Description */}
                <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
                  {reason.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
