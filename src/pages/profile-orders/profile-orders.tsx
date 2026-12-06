import { fetchUserOrders, selectUserOrders, selectUserOrdersLoading } from '@slices';
import { Preloader } from '@ui';
import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import { useDispatch, useSelector } from '@services/store';
import { ORDERS_REFRESH_INTERVAL_MS } from '@utils/constants';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const orders = useSelector(selectUserOrders);
  const isLoading = useSelector(selectUserOrdersLoading);

  useEffect(() => {
    let isStopped = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const refresh = async (): Promise<void> => {
      await dispatch(fetchUserOrders());
      if (!isStopped) {
        timeoutId = setTimeout(() => {
          void refresh();
        }, ORDERS_REFRESH_INTERVAL_MS);
      }
    };

    void refresh();

    return (): void => {
      isStopped = true;
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    };
  }, [dispatch]);

  if (isLoading && !orders.length) {
    return <Preloader />;
  }

  return <ProfileOrdersUI orders={orders} />;
};
