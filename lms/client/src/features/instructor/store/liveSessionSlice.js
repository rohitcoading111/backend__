
import { createSlice } from "@reduxjs/toolkit";

import {
  createLiveSessionThunk,
  getActiveLiveSessionThunk,
  endLiveSessionThunk,
  getLiveKitRoomThunk,
} from "../thunks/liveSessionThunk";

const initialState = {
  session: null,
  activeSession: null,
  token: null,
  liveKitUrl: null,
  room: null,
  activeSessionCourseId: null,
  loading: false,
  error: null,
  recording:null,
};

const liveSessionSlice = createSlice({
  name: "liveSession",
  initialState,
  reducers: {
    clearLiveSessionError(state) {
      state.error = null;
    },

    clearLiveSession(state) {
      state.session = null;
      state.activeSession = null;
      state.token = null;
      state.liveKitUrl = null;
      state.room = null;
      state.activeSessionCourseId = null;
      state.error = null;
      state.recording = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Create live session
      .addCase(createLiveSessionThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.recording = null;
      })
      .addCase(createLiveSessionThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.recording = action.payload.recording;

        state.session = action.payload.session;
        state.token = action.payload.token;
        state.liveKitUrl = action.payload.liveKitUrl;

        state.activeSession = action.payload.session;
        state.activeSessionCourseId =
          action.payload.session.course?._id ||
          action.payload.session.course;
      })
      .addCase(createLiveSessionThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get active session
      .addCase(getActiveLiveSessionThunk.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.recording = null;
        state.activeSessionCourseId = action.meta.arg;
        state.activeSession = null;
        state.session = null;
        state.token = null;
        state.liveKitUrl = null;
      })
      .addCase(getActiveLiveSessionThunk.fulfilled, (state, action) => {
        if (state.activeSessionCourseId !== action.meta.arg) return;

        state.loading = false;
        state.activeSession = action.payload?.session || action.payload;
        state.session = action.payload?.session || null;
        state.token = action.payload?.token || null;
        state.liveKitUrl = action.payload?.liveKitUrl || null;
        state.recording = action.payload?.recording || null;
      })
      .addCase(getActiveLiveSessionThunk.rejected, (state, action) => {
        if (state.activeSessionCourseId !== action.meta.arg) return;

        state.loading = false;
        state.error = action.payload;
      })

      // End live session
      .addCase(endLiveSessionThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(endLiveSessionThunk.fulfilled, (state) => {
        state.loading = false;

        state.session = null;
        state.activeSession = null;
        state.token = null;
        state.liveKitUrl = null;
        state.room = null;
        state.activeSessionCourseId = null;
        state.recording = null;
      })
      .addCase(endLiveSessionThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Get LiveKit room
      .addCase(getLiveKitRoomThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getLiveKitRoomThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.room = action.payload;
      })
      .addCase(getLiveKitRoomThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearLiveSessionError,
  clearLiveSession,
} = liveSessionSlice.actions;

export default liveSessionSlice.reducer;
