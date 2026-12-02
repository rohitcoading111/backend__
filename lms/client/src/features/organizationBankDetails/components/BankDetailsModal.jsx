import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchSuperAdminBankDetailsByOrganization,
  rejectSuperAdminBankDetails,
  verifySuperAdminBankDetails,
} from "../thunks/superAdminBankDetailsThunks.js";
import { clearBankDetailsFeedback } from "../store/superAdminBankDetailsSlice.js";
import BankVerificationStatus from "./BankVerificationStatus.jsx";

function BankDetailsModal({ organizationId, onClose, onUpdated }) {
  const dispatch = useDispatch();
  const {
    details,
    detailsOrganizationId,
    isLoadingDetails,
    detailsError,
    isUpdating,
    actionError,
    actionSuccess,
  } = useSelector((state) => state.superAdminBankDetails);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const isLoading = isLoadingDetails || detailsOrganizationId !== organizationId;
  const currentDetails = detailsOrganizationId === organizationId ? details : null;

  const updateDecision = async (action) => {
    dispatch(clearBankDetailsFeedback());
    const result =
      action === "verify"
        ? await dispatch(verifySuperAdminBankDetails(organizationId))
        : await dispatch(
            rejectSuperAdminBankDetails({ organizationId, rejectionReason }),
          );
    if (
      verifySuperAdminBankDetails.fulfilled.match(result) ||
      rejectSuperAdminBankDetails.fulfilled.match(result)
    ) {
      setIsRejecting(false);
      setRejectionReason("");
      await onUpdated?.();
    }
  };

  useEffect(() => {
    if (!organizationId) return;
    dispatch(fetchSuperAdminBankDetailsByOrganization(organizationId));
  }, [dispatch, organizationId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm transition-[background-color,backdrop-filter] duration-300"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bank-details-modal-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-white/20 bg-gradient-to-br from-white/[0.08] via-[#111111] to-[#080808] p-6 text-white shadow-[0_0_60px_rgba(255,255,255,0.09)]"
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Organization bank details</p>
            <h3 id="bank-details-modal-title" className="mt-2 text-2xl font-semibold text-white">{currentDetails?.organization?.name || "Bank details"}</h3>
          </div>

          <button type="button" onClick={onClose} className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-200">
            <X size={18} />
          </button>
        </div>

        {(detailsError || actionError) ? (
          <div role="alert" className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{detailsError || actionError}</div>
        ) : null}
        {actionSuccess ? (
          <div role="status" className="mb-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">{actionSuccess}</div>
        ) : null}

        {isLoading ? (
          <div className="h-52 animate-pulse rounded-2xl bg-white/5" />
        ) : currentDetails ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Account holder</p>
                <p className="mt-2 text-lg font-semibold text-white">{currentDetails.accountHolderName}</p>
              </div>
              <BankVerificationStatus status={currentDetails.verificationStatus} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Bank</p>
                <p className="mt-2 text-base font-semibold text-white">{currentDetails.bankName}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Masked account number</p>
                <p className="mt-2 text-base font-semibold text-white">{currentDetails.accountNumber || "XXXX XXXX 0000"}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">IFSC</p>
                <p className="mt-2 text-base font-semibold text-white">{currentDetails.ifscCode}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Account type</p>
                <p className="mt-2 text-base font-semibold text-white">{currentDetails.accountType}</p>
              </div>
            </div>

            {currentDetails.bankProof?.url ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Bank proof</p>
                <a href={currentDetails.bankProof.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm text-white underline decoration-white/30">
                  Open proof
                </a>
              </div>
            ) : null}

            {currentDetails.submittedBy ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
                Submitted: {new Date(currentDetails.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </div>
            ) : null}

            {currentDetails.verificationStatus === "REJECTED" && currentDetails.rejectionReason ? (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                Rejection reason: {currentDetails.rejectionReason}
              </div>
            ) : null}

            {currentDetails.verificationStatus === "PENDING" ? (
              <div className="space-y-4 border-t border-white/10 pt-5">
                {isRejecting ? (
                  <label className="block space-y-2 text-sm text-slate-300">
                    <span>Reason for rejection</span>
                    <textarea
                      value={rejectionReason}
                      onChange={(event) => setRejectionReason(event.target.value)}
                      rows={3}
                      maxLength={500}
                      disabled={isUpdating}
                      className="w-full resize-y rounded-xl border border-white/10 bg-[#0d0d0d] px-3 py-3 text-white outline-none transition focus:border-white/20 disabled:opacity-60"
                      placeholder="Explain what needs to be corrected"
                    />
                  </label>
                ) : null}

                <div className="flex flex-wrap justify-end gap-3">
                  {isRejecting ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIsRejecting(false);
                        setRejectionReason("");
                        dispatch(clearBankDetailsFeedback());
                      }}
                      disabled={isUpdating}
                      className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10 disabled:opacity-60"
                    >
                      Cancel
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        dispatch(clearBankDetailsFeedback());
                        setIsRejecting(true);
                      }}
                      disabled={isUpdating}
                      className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-500/20 disabled:opacity-60"
                    >
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      isRejecting
                        ? updateDecision("reject")
                        : updateDecision("verify")
                    }
                    disabled={
                      isUpdating ||
                      (isRejecting && !rejectionReason.trim())
                    }
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      isRejecting
                        ? "bg-red-500 text-white hover:bg-red-400"
                        : "bg-emerald-400 text-slate-950 hover:bg-emerald-300"
                    }`}
                  >
                    {isRejecting ? null : <Check size={16} />}
                    {isUpdating
                      ? "Saving..."
                      : isRejecting
                        ? "Confirm rejection"
                        : "Verify bank details"}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-8 text-center text-slate-400">
            No bank details found for this organization.
          </div>
        )}
      </div>
    </div>
  );
}

export default BankDetailsModal;
