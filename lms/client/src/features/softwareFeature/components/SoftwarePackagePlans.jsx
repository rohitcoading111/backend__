import { useEffect } from "react";
import useSoftwarePackage from "../hooks/useSoftwarePackage.js";

const SoftwarePackagePlans = ({ onSelectPackage }) => {
  const { packages, loading, error, fetchPackages } = useSoftwarePackage();

  useEffect(() => {
    fetchPackages();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-gray-400">
        Loading software packages...
      </div>
    );
  }

  if (error) {
    return <div className="py-20 text-center text-red-400">{error}</div>;
  }

  if (!packages.length) {
    return (
      <div className="py-20 text-center text-gray-400">
        No packages available currently.
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {packages.map((pkg) => (
        <div
          key={pkg._id}
          className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#111111] p-6 transition hover:-translate-y-1 hover:border-white/35 hover:bg-[#151515]"
        >
          {/* Header Section */}
          <div>
            <h3 className="text-2xl font-semibold text-white">{pkg.name}</h3>
            <p className="mt-3 text-3xl font-bold text-neutral-200">
              ₹{pkg.price?.toLocaleString("en-IN")}
            </p>
            <p className="mt-3 leading-6 text-gray-400">{pkg.description}</p>
          </div>

          {/* Features List: flex-1 bachi hui saari height le lega */}
          <ul className="mt-6 flex-1 space-y-3 border-t border-white/10 pt-6">
            {pkg.features?.map((feature, index) => (
              <li key={feature.key || index} className="flex items-start gap-3">
                <span className="mt-0.5 text-neutral-300">✓</span>
                <div>
                  <p className="font-medium text-white">
                    {feature.label || feature}
                  </p>
                  {feature.description && (
                    <p className="mt-1 text-sm text-gray-400">
                      {feature.description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {/* Button: mt-auto isko hamesha bottom mein push karega */}
          <button
            onClick={() => onSelectPackage(pkg)}
            className="mt-8 w-full cursor-pointer rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-neutral-200"
          >
            Choose {pkg.name}
          </button>
        </div>
      ))}
    </div>
  );
};

export default SoftwarePackagePlans;
