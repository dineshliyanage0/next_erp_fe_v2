import { combineReducers } from "redux";

import _common from '../reducers/common/common-store';
import apiService from "../../services/api.service";
import _confirmationDialog from './confirm-dialog'

const rootReducer = combineReducers({
    common: _common,
    confirmDialog: _confirmationDialog,
    [apiService.reducerPath]: apiService.reducer,
});

export default rootReducer;