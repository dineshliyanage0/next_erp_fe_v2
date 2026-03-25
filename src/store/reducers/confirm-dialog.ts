import { createSlice } from '@reduxjs/toolkit'
import { ReactElement } from 'react'

interface ConfirmationDialogModelState {
    visible: boolean
    model: {
        title?: string,
        description?: string | ReactElement,
        onConfirm: () => void
    }
}

const initialState = {
    visible: false,
    model: {
        "title": "Confirmation Required!",
        "description": "Are you sure you want to continue the action?"
    }
} as ConfirmationDialogModelState

const slice = createSlice({
    name: 'confirm-dialog-store',
    initialState,
    reducers: {
        showConfirmDialog(state, { payload }) {
            state.visible = true
            state.model = { ...state.model, ...payload }
        },
        hideConfirmDialog(state) {
            state.visible = false
        },
        setVisibility(state, { payload }) {
            state.visible = payload

            if (!payload) {
                state.model = {
                    "title": "Confirmation Required!",
                    "description": "Are you sure you want to continue the action?",
                    onConfirm: () => { }
                }
            }
        }
    },
})

export const { showConfirmDialog, hideConfirmDialog, setVisibility } = slice.actions
export default slice.reducer