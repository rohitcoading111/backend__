import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import SoftwarePackagePlans from "../components/SoftwarePackagePlans.jsx";
import SoftwarePackageRequestForm from "../components/SoftwarePackageRequestForm.jsx";
import { getDashboardReturnPath } from "../../auth/utils/getDashboardPath.js";
import SEO from "../../../components/SEO.jsx";

const SoftwarePackagesPage = () => {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();
  const [selectedPackage, setSelectedPackage] = useState(null);
  const returnPath = getDashboardReturnPath(user, location.state?.returnTo);

  const handleSelectPackage = (pkg) => {
    setSelectedPackage(pkg);
  };

  const handleBack = () => {
    setSelectedPackage(null);
  };

  return (
    <section className="min-h-screen bg-[#080808] px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-8">
      <SEO
        title="Software Development Packages | LearnHub"
        description="Compare LearnHub software development packages, explore project support options, and send a request to the LearnHub team."
        path="/software-packages"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Software Packages", path: "/software-packages" },
        ]}
      />
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex items-center justify-between gap-4 border-b border-white/10 pb-5">
          <Link
            to={returnPath}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-neutral-200 transition hover:border-white/35 hover:bg-white/10"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">
              {returnPath === "/" ? "Back to home" : "Back to dashboard"}
            </span>
            <span className="sm:hidden">Back</span>
          </Link>
          <Link
            to="/"
            className="text-sm font-bold tracking-tight text-neutral-300 transition hover:text-white"
          >
            LearnHub
          </Link>
        </header>

        {!selectedPackage ? (
          <>
            {/* Header */}
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-neutral-400">
                Software Development
              </p>

              <h1 className="text-3xl font-bold sm:text-5xl">
                Software Development Packages
              </h1>

              <p className="mt-4 leading-7 text-neutral-400">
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
              className="mb-8 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm text-neutral-300 transition hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft size={15} />
              Back to plans
            </button>

            {/* Selected package */}
            <div className="mb-8 rounded-2xl border border-white/15 bg-white/[0.04] p-5">
              <p className="text-sm text-neutral-400">
                Selected Package
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-2xl font-semibold">
                  {selectedPackage.name}
                </h2>

                <p className="text-xl font-bold text-neutral-200">
                  ₹{selectedPackage.price?.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {/* Request Form */}
            <div className="rounded-2xl border border-white/10 bg-[#111111] p-6 sm:p-8">
              <h2 className="mb-2 text-2xl font-semibold">
                Request from Admin
              </h2>

              <p className="mb-6 text-sm leading-6 text-neutral-400">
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