import { useEffect } from "react";
import useSoftwarePackage from "../hooks/useSoftwarePackage.js";

const SoftwarePackageRequests = () => {
  const { requests, loading, error, fetchRequests } = useSoftwarePackage();

  useEffect(() => {
    fetchRequests();
  }, []);

  if (loading) {
    return (
      <div className="py-10 text-center text-gray-400">
        Loading requests...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-10 text-center text-red-400">
        {error}
      </div>
    );
  }

  if (!requests.length) {
    return (
      <div className="py-10 text-center text-gray-400">
        No software package requests found.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.map((request) => (
        <div
          key={request._id}
          className="rounded-2xl border border-white/10 bg-white/5 p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold text-white">
                {request.name}
              </h3>

              <p className="mt-1 text-sm text-gray-400">
                {request.email}
              </p>

              <p className="text-sm text-gray-400">
                {request.phone}
              </p>
            </div>

            <div className="text-right">
              <p className="font-medium text-white">
                {request.packageName}
              </p>

              <p className="text-blue-400">
                ₹{request.packagePrice?.toLocaleString("en-IN")}
              </p>

              <span className="mt-2 inline-block rounded-full bg-yellow-500/10 px-3 py-1 text-xs text-yellow-400">
                {request.status}
              </span>
            </div>
          </div>

          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="text-sm leading-6 text-gray-300">
              {request.description || "No requirements provided."}
            </p>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            {request.createdAt
              ? new Date(request.createdAt).toLocaleDateString("en-IN")
              : ""}
          </p>
        </div>
      ))}
    </div>
  );
};

export default SoftwarePackageRequests;