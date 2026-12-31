import {createSlice} from "@reduxjs/toolkit";

const userSlice=createSlice({
    name:"user",
    initialState:{
        userData:null
    },
    reducers:{
        setUserData:(state,action)=>{
            state.userData = action.payload
        },
       
updateUserCredits: (state, action) => {
  if (state.userData) {
    state.userData.credits = action.payload.credits;
    if (action.payload.plan) {
      state.userData.plan = action.payload.plan;
    }
  }
},

    }
})

export const {setUserData,updateUserCredits} = userSlice.actions;
export default userSlice.reducer
