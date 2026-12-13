import {
  selectIngredients,
  selectIngredientsError,
  selectIngredientsLoading,
  selectIngredientsStatus,
} from '@slices';
import { OrdersListUI, Preloader } from '@ui';
import { memo } from 'react';

import { useSelector } from '@services/store';

import type { OrdersListProps } from './type';

export const OrdersList = memo(function OrdersList({
  orders,
}: OrdersListProps): React.JSX.Element {
  const ingredients = useSelector(selectIngredients);
  const isIngredientsLoading = useSelector(selectIngredientsLoading);
  const ingredientsStatus = useSelector(selectIngredientsStatus);
  const ingredientsError = useSelector(selectIngredientsError);

  if (isIngredientsLoading || ingredientsStatus === 'idle') {
    return <Preloader />;
  }

  if (ingredientsError) {
    return (
      <p className="text text_type_main-medium pt-6">
        Не удалось загрузить ингредиенты
        {ingredientsError.message ? `: ${ingredientsError.message}` : '.'}
      </p>
    );
  }

  if (!ingredients.length) {
    return <p className="text text_type_main-medium pt-6">Нет ингредиентов</p>;
  }

  const orderByDate = [...orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return <OrdersListUI orderByDate={orderByDate} />;
});
