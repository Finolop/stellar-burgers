import { combineSlices } from '@reduxjs/toolkit';

import { ingredientsSlice } from './slices/ingredients-slice';

export const rootReducer = combineSlices(ingredientsSlice);
