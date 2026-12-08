
import { combineReducers } from "redux";

import authReducer from "./authReducer.js";
import salleReducer from "./salleReducer.js";
import cartonReducer from "./cartonReducer.js";
import mancheReducer from "./mancheReducer.js";
import socketReducer from "./socketReducer.js";

const rootReducer = combineReducers({
    auth: authReducer,
    salles: salleReducer,
    cartons: cartonReducer,
    manches: mancheReducer,
    socket: socketReducer,
});

export default rootReducer;
