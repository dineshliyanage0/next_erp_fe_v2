import {createSlice} from "@reduxjs/toolkit";

const initialState = {
    user: null,
    costCenterDetails: null
}

const slice: any = createSlice({
    name: "common.slice",
    initialState,
    reducers: {
        setUser(state, {payload}) {
            state.user = payload
        },
        clearUser(state) {
            state.user = null
        },
        setCostCenterDetails(state, {payload}) {
            state.costCenterDetails = payload
        },
        clearCostCenterDetails(state) {
            state.costCenterDetails = null
        }
    }
})

export const {setUser, clearUser, setCostCenterDetails, clearCostCenterDetails} = slice.actions;
export default slice.reducer;