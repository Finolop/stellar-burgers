import {
  fetchFeeds,
  selectFeedError,
  selectFeedOrders,
  selectHasLoadedFeeds,
} from '@slices';
import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import { useDispatch, useSelector } from '@services/store';
import { ORDERS_REFRESH_INTERVAL_MS } from '@utils/constants';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector(selectFeedOrders);
  const hasLoadedFeeds = useSelector(selectHasLoadedFeeds);
  const feedError = useSelector(selectFeedError);

  useEffect(() => {
    let isStopped = false;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const refresh = async (): Promise<void> => {
      await dispatch(fetchFeeds());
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

  const handleGetFeeds = (): void => {
    void dispatch(fetchFeeds('manual'));
  };

  if (!hasLoadedFeeds) {
    return <Preloader />;
  }

  const errorText = feedError
    ? `Не удалось загрузить заказы${feedError.message ? `: ${feedError.message}` : '.'}`
    : undefined;

  return (
    <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} errorText={errorText} />
  );
};
