'use client';

import { CareServicesSection } from './CareServicesSection';
import { ServicesSection } from './ServicesSection';
import { SpecialistsSection } from './SpecialistsSection';
import { ReasonsSection } from './ReasonsSection';

/** Healthcare home page with care services, service cards, specialists, and reasons sections */
export function Home2PostsPage() {
  return (
    <main className="w-full">
      {/* Care Services Section (dropdown-style cards) */}
      <CareServicesSection />

      {/* Services Section (service cards with gradient background) */}
      <ServicesSection />

      {/* Featured Specialists Section */}
      <SpecialistsSection />

      {/* Why Choose Scriband Section */}
      <ReasonsSection />

      {/* Additional Content */}
      <section className="py-16 md:py-20 bg-white">
        <div className="container px-4 mx-auto max-w-4xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Getting Started is Easy
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Follow these simple steps to receive professional medical guidance from the comfort of your home
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Step 1 */}
              <div className="text-center">
                <div className="flex items-center justify-center w-16 h-16 rounded-full mx-auto mb-4" style={{ backgroundColor: '#066d8a' }}>
                  <span className="text-2xl font-bold text-white">1</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Upload Documents</h3>
                <p className="text-gray-600">Submit your medical documents and health information</p>
              </div>

              {/* Step 2 */}
              <div className="text-center">
                <div className="flex items-center justify-center w-16 h-16 rounded-full mx-auto mb-4" style={{ backgroundColor: '#066d8a' }}>
                  <span className="text-2xl font-bold text-white">2</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Connect with Doctor</h3>
                <p className="text-gray-600">Get matched with a verified healthcare professional</p>
              </div>

              {/* Step 3 */}
              <div className="text-center">
                <div className="flex items-center justify-center w-16 h-16 rounded-full mx-auto mb-4" style={{ backgroundColor: '#066d8a' }}>
                  <span className="text-2xl font-bold text-white">3</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Receive Guidance</h3>
                <p className="text-gray-600">Get professional medical diagnosis and recommendations</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
