import { useForm } from "react-hook-form";
import useSoftwarePackage from "../hooks/useSoftwarePackage.js";
import { submitSoftwarePackageRequest } from "../thunk/softwarePackage.thunk.js";

const SoftwarePackageRequestForm = ({ selectedPackage }) => {
  const { submitRequest, submitting, error, success, clearState } = useSoftwarePackage();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (formData) => {
    clearState();

    const payload = {
      ...formData,
      packageSlug: selectedPackage.slug,
    };

    const result = await submitRequest(payload);

    if (submitSoftwarePackageRequest.fulfilled.match(result)) {
      reset();
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      {/* Name */}
      <div>
        <label className="mb-2 block text-sm text-neutral-300">
          Full Name
        </label>

        <input
          {...register("name", {
            required: "Name is required",
          })}
          placeholder="Enter your name"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-white outline-none transition focus:border-white/50"
        />

        {errors.name && (
          <p className="mt-1 text-sm text-red-400">
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="mb-2 block text-sm text-neutral-300">
          Email
        </label>

        <input
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: "Enter a valid email",
            },
          })}
          placeholder="Enter your email"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-white outline-none transition focus:border-white/50"
        />

        {errors.email && (
          <p className="mt-1 text-sm text-red-400">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label className="mb-2 block text-sm text-neutral-300">
          Phone Number
        </label>

        <input
          {...register("phone", {
            required: "Phone number is required",
          })}
          placeholder="Enter your phone number"
          className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-white outline-none transition focus:border-white/50"
        />

        {errors.phone && (
          <p className="mt-1 text-sm text-red-400">
            {errors.phone.message}
          </p>
        )}
      </div>

      {/* Requirements */}
      <div>
        <label className="mb-2 block text-sm text-neutral-300">
          Project Requirements
        </label>

        <textarea
          {...register("message", {
            required: "Project requirements are required",
          })}
          rows={4}
          placeholder="Describe your project..."
          className="w-full resize-none rounded-xl border border-white/15 bg-black/40 px-4 py-3 text-white outline-none transition focus:border-white/50"
        />

        {errors.message && (
          <p className="mt-1 text-sm text-red-400">
            {errors.message.message}
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Success */}
      {success && (
        <p className="text-sm text-neutral-300">
          Your request has been submitted successfully!
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-white px-5 py-3 font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Submitting..." : "Submit Request"}
      </button>
    </form>
  );
};

export default SoftwarePackageRequestForm;