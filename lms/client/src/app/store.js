import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlices/authSlice";
import instructorReducer from "../features/instructor/store/instructorSlice.js";
import moduleReducer from "../features/instructor/store/moduleSlice";
import lectureReducer from "../features/instructor/store/lectureSlice.js";
import liveSessionReducer from "../features/instructor/store/liveSessionSlice";
import dsaReducer from "../features/dsa/dsaSlices/dsaSlice";
import aiReducer from "../features/ai/aiSclice/aiSlice.js";
import interviewPrepReducer from "../features/interviewPrep/store/interviewPrepSlice.js";
import softwarePackageReducer from "../features/softwareFeature/slices/softwarePackageSlice.js";
import adminReducer from "../features/admin/store/adminSlice.js";
import interviewQuestionAdminReducer from "../features/admin/store/interviewQuestionAdminSlice.js";
import paymentAnalyticsReducer from "../features/paymentAnalytics/store/paymentAnalyticsSlice.js";
import superAdminBankDetailsReducer from "../features/organizationBankDetails/store/superAdminBankDetailsSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    instructor: instructorReducer,
    modules: moduleReducer,
    lectures: lectureReducer,
    liveSession: liveSessionReducer,
    dsa: dsaReducer,
    ai: aiReducer,
    interviewPrep: interviewPrepReducer,
    softwarePackage: softwarePackageReducer,
    admin: adminReducer,
    interviewQuestionAdmin: interviewQuestionAdminReducer,
    paymentAnalytics: paymentAnalyticsReducer,
    superAdminBankDetails: superAdminBankDetailsReducer,
  },
});