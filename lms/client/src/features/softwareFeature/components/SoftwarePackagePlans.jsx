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
    return (
      <div className="py-20 text-center text-red-400">
        {error}
      </div>
    );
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
          className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition hover:border-blue-500/50"
        >
          <div>
            <h3 className="text-2xl font-semibold text-white">
              {pkg.name}
            </h3>

            <p className="mt-3 text-3xl font-bold text-blue-400">
              ₹{pkg.price?.toLocaleString("en-IN")}
            </p>

            <p className="mt-3 leading-6 text-gray-400">
              {pkg.description}
            </p>
          </div>

          {pkg.features?.length > 0 && (
            <ul className="mt-6 space-y-3">
              {pkg.features.map((feature, index) => (
                <li
                  key={index}
                  className="flex gap-3 text-sm text-gray-300"
                >
                  <span className="text-blue-400">✓</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}

          <button
            onClick={() => onSelectPackage(pkg)}
            className="mt-8 w-full rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            Choose {pkg.name}
          </button>
        </div>
      ))}
    </div>
  );
};

export default SoftwarePackagePlans;