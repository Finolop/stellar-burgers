import {
  clearCurrentOrder,
  fetchOrderByNumber,
  selectCurrentOrder,
  selectCurrentOrderError,
  selectCurrentOrderStatus,
  selectIngredients,
  selectIngredientsError,
  selectIngredientsLoading,
  selectIngredientsStatus,
  selectOrderLoading,
} from '@slices';
import { Preloader, OrderInfoUI } from '@ui';
import { useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';

import { useDispatch, useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const orderData = useSelector(selectCurrentOrder);
  const isOrderLoading = useSelector(selectOrderLoading);
  const orderStatus = useSelector(selectCurrentOrderStatus);
  const orderError = useSelector(selectCurrentOrderError);

  const { number } = useParams<{ number: string }>();
  const dispatch = useDispatch();

  const ingredients = useSelector(selectIngredients);
  const isIngredientsLoading = useSelector(selectIngredientsLoading);
  const ingredientsStatus = useSelector(selectIngredientsStatus);
  const ingredientsError = useSelector(selectIngredientsError);

  useEffect(() => {
    if (number) {
      void dispatch(fetchOrderByNumber(Number(number)));
    }
    return (): void => {
      dispatch(clearCurrentOrder());
    };
  }, [dispatch, number]);

  const orderInfo = useMemo(() => {
    if (!orderData || orderData.number !== Number(number) || !ingredients.length) {
      return null;
    }

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients, number]);

  if (
    isIngredientsLoading ||
    ingredientsStatus === 'idle' ||
    isOrderLoading ||
    orderStatus === 'idle' ||
    (orderData !== null && orderData.number !== Number(number))
  ) {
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

  if (orderError) {
    return (
      <p className="text text_type_main-medium pt-6">
        Не удалось загрузить заказ
        {orderError.message ? `: ${orderError.message}` : '.'}
      </p>
    );
  }

  if (!orderInfo) {
    return <p className="text text_type_main-medium pt-6">Заказ не найден</p>;
  }

  return <OrderInfoUI orderInfo={orderInfo} />;
};
