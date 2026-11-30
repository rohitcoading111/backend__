import { useState } from "react";

import SoftwarePackagePlans from "../components/SoftwarePackagePlans.jsx";
import SoftwarePackageRequestForm from "../components/SoftwarePackageRequestForm.jsx";

const SoftwarePackagesPage = () => {
  const [selectedPackage, setSelectedPackage] = useState(null);

  const handleSelectPackage = (pkg) => {
    setSelectedPackage(pkg);
  };

  const handleBack = () => {
    setSelectedPackage(null);
  };

  return (
    <section className="min-h-screen bg-gray-950 px-4 py-16 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {!selectedPackage ? (
          <>
            {/* Header */}
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
                Software Development
              </p>

              <h1 className="text-3xl font-bold sm:text-5xl">
                Choose Your Development Plan
              </h1>

              <p className="mt-4 leading-7 text-gray-400">
                Choose a package that matches your project requirements.
                Explore the features and send your request to our admin team.
              </p>
            </div>

            {/* Plans */}
            <SoftwarePackagePlans onSelectPackage={handleSelectPackage} />
          </>
        ) : (
          <div className="mx-auto max-w-2xl">
            {/* Back */}
            <button
              onClick={handleBack}
              className="mb-8 text-sm text-gray-400 transition hover:text-white"
            >
              ← Back to plans
            </button>

            {/* Selected package */}
            <div className="mb-8 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5">
              <p className="text-sm text-gray-400">
                Selected Package
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-2xl font-semibold">
                  {selectedPackage.name}
                </h2>

                <p className="text-xl font-bold text-blue-400">
                  ₹{selectedPackage.price?.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {/* Request Form */}
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
              <h2 className="mb-2 text-2xl font-semibold">
                Request from Admin
              </h2>

              <p className="mb-6 text-sm leading-6 text-gray-400">
                Share your details and project requirements. Our team
                will contact you regarding your selected package.
              </p>

              <SoftwarePackageRequestForm
                selectedPackage={selectedPackage}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default SoftwarePackagesPage;