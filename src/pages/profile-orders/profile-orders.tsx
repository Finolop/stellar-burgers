import { useDispatch, useSelector } from '@/services/store';
import { fetchUserOrders, selectUserOrders, selectUserOrdersLoading } from '@slices';
import { Preloader } from '@ui';
import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const orders = useSelector(selectUserOrders);
  const isLoading = useSelector(selectUserOrdersLoading);

  useEffect(() => {
    void dispatch(fetchUserOrders());
    const intervalId = setInterval(() => {
      void dispatch(fetchUserOrders());
    }, 5000);

    return (): void => {
      clearInterval(intervalId);
    };
  }, [dispatch]);

  if (isLoading && !orders.length) {
    return <Preloader />;
  }

  return <ProfileOrdersUI orders={orders} />;
};
